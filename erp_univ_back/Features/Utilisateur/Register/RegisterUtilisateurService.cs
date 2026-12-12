using erp_univ_back.Features.Utilisateur.Config;
using erp_univ_back.Features.Utilisateur.Service;
using erp_univ_back.Shared.Data;
using erp_univ_back.Shared.Exceptions;
using erp_univ_back.Shared.Utils;
using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace erp_univ_back.Features.Utilisateur.Register;

public interface IRegisterUtilisateurService
{
    Task<RegisterUtilisateurResponse> ExecuteAsync(
        RegisterUtilisateurRequest request,
        CancellationToken ct = default);
}

/// <summary>
/// Cas d'usage : enregistrer un compte rattaché à un établissement.
///
/// Le mot de passe est généré ici, jamais choisi par l'appelant.
/// La livraison des identifiants est déléguée à
/// <see cref="IDistributionIdentifiantsService"/> :
/// - V1 : affichage unique dans la réponse ;
/// - V2 : envoi par email, sans modifier ce service.
///
/// Si une transaction existe déjà (création d'établissement + admin),
/// ce service s'y rattache au lieu d'en ouvrir une nouvelle.
/// </summary>
public class RegisterUtilisateurService(
    ErpUnivDbContext _db,
    UserManager<UtilisateurEntity> _userManager,
    IMotDePasseGenerator _motDePasseGenerator,
    IDistributionIdentifiantsService _distribution,
    IValidator<RegisterUtilisateurRequest> _validator) : IRegisterUtilisateurService
{
    public async Task<RegisterUtilisateurResponse> ExecuteAsync(
        RegisterUtilisateurRequest request,
        CancellationToken ct = default)
    {
        var validation = await _validator.ValidateAsync(request, ct);

        if (!validation.IsValid)
        {
            throw new BadRequestException(validation.Errors.First().ErrorMessage);
        }

        var email = request.Email.Trim().ToLowerInvariant();

        if (await _userManager.FindByEmailAsync(email) is not null)
        {
            throw new ConflictException(
                $"Un compte avec l'email '{email}' existe déjà."
            );
        }

        if (!await _db.Etablissements.AnyAsync(
                e => e.Id == request.EtablissementId, ct))
        {
            throw new NotFoundException("L'établissement spécifié n'existe pas.");
        }

        if (!await _db.Roles.AnyAsync(r => r.Name == request.Role, ct))
        {
            throw new BadRequestException(
                $"Le rôle '{request.Role}' n'existe pas."
            );
        }

        var transactionExistante = _db.Database.CurrentTransaction is not null;

        await using var transaction = transactionExistante
            ? null
            : await _db.Database.BeginTransactionAsync(ct);

        try
        {
            var motDePasse = _motDePasseGenerator.Generer();

            var utilisateur = new UtilisateurEntity
            {
                UserName = email,
                Email = email,
                NomComplet = request.NomComplet.Trim(),
                Telephone = string.IsNullOrWhiteSpace(request.Telephone)
                    ? null
                    : request.Telephone.Trim(),
                EtablissementId = request.EtablissementId,
                EstActive = true,
                EmailConfirmed = true,
                LockoutEnabled = true
            };

            var creation = await _userManager.CreateAsync(
                utilisateur,
                motDePasse
            );

            if (!creation.Succeeded)
            {
                throw new BadRequestException(FormaterErreurs(creation));
            }

            var ajoutRole = await _userManager.AddToRoleAsync(
                utilisateur,
                request.Role
            );

            if (!ajoutRole.Succeeded)
            {
                throw new BadRequestException(FormaterErreurs(ajoutRole));
            }

            var distribution = await _distribution.DistribuerAsync(
                utilisateur,
                motDePasse,
                ct
            );

            if (!transactionExistante)
            {
                await transaction!.CommitAsync(ct);
            }

            return new RegisterUtilisateurResponse(
                utilisateur.Id,
                utilisateur.Email!,
                utilisateur.NomComplet,
                utilisateur.Telephone,
                request.EtablissementId,
                [request.Role],
                distribution.MotDePasseTemporaire,
                distribution.Mode
            );
        }
        catch
        {
            if (!transactionExistante)
            {
                await transaction!.RollbackAsync(ct);
            }

            throw;
        }
    }

    private static string FormaterErreurs(IdentityResult resultat) =>
        string.Join(" ", resultat.Errors.Select(e => e.Description));
}
