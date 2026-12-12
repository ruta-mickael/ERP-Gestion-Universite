namespace erp_univ_back.Features.Etablissement.Create;

using erp_univ_back.Features.Utilisateur.Config;
using erp_univ_back.Features.Utilisateur.Register;
using erp_univ_back.Shared.Data;
using erp_univ_back.Shared.Exceptions;
using FluentValidation;
using Mapster;
using Microsoft.EntityFrameworkCore;

public interface ICreateEtablissementService
{
    Task<CreateEtablissementResponse> ExecuteAsync(CreateEtablissementRequest request, CancellationToken ct = default);
}

/// <summary>
/// Cas d'usage : créer un établissement et son premier administrateur
/// dans une seule transaction.
///
/// L'établissement et l'utilisateur partagent le même ErpUnivDbContext
/// scoped : si la création du compte échoue, l'établissement est annulé.
/// </summary>
public class CreateEtablissementService(
    ErpUnivDbContext _db,
    IRegisterUtilisateurService _registerService,
    IValidator<CreateEtablissementRequest> _validator) : ICreateEtablissementService
{
    public async Task<CreateEtablissementResponse> ExecuteAsync(CreateEtablissementRequest request, CancellationToken ct = default)
    {
        var verification = await _validator.ValidateAsync(request, ct);
        if (!verification.IsValid)
            throw new BadRequestException(verification.Errors.First().ErrorMessage);

        if (await _db.Etablissements.AnyAsync(e => e.Nom == request.Nom, ct))
            throw new ConflictException($"Un établissement avec le nom '{request.Nom}' existe déjà.");

        if (await _db.Etablissements.AnyAsync(e => e.Email == request.Email, ct))
            throw new ConflictException($"L'adresse email '{request.Email}' est déjà utilisée par un autre établissement.");

        if (await _db.Etablissements.AnyAsync(e => e.Telephone == request.Telephone, ct))
            throw new ConflictException($"Le numéro de téléphone '{request.Telephone}' est déjà enregistré.");

        if(await _db.Etablissements.AnyAsync(e=>e.Code == request.Code)){
            throw new ConflictException($"Le code '{request.Code}' est deja utilisé");
        }

        var adminEmail = request.AdminEmail!.Trim().ToLowerInvariant();

        if (await _db.Users.AnyAsync(
                u => u.NormalizedEmail == adminEmail.ToUpperInvariant(), ct))
        {
            throw new ConflictException(
                $"Un compte avec l'email '{adminEmail}' existe déjà."
            );
        }

        await using var transaction = await _db.Database.BeginTransactionAsync(ct);

        try
        {
            var entity = request.Adapt<EtablissementEntity>();
            _db.Etablissements.Add(entity);
            await _db.SaveChangesAsync(ct);

            // Le service d'enregistrement détecte la transaction existante
            // et s'y rattache : pas de transaction imbriquée.
            var admin = await _registerService.ExecuteAsync(
                new RegisterUtilisateurRequest(
                    adminEmail,
                    request.AdminNomComplet!.Trim(),
                    string.IsNullOrWhiteSpace(request.AdminTelephone)
                        ? null
                        : request.AdminTelephone.Trim(),
                    entity.Id,
                    UtilisateurRoles.AdminEtablissement
                ),
                ct
            );

            await transaction.CommitAsync(ct);

            return entity.Adapt<CreateEtablissementResponse>() with
            {
                AdminId = admin.Id,
                AdminEmail = admin.Email,
                AdminMotDePasseTemporaire = admin.MotDePasseTemporaire
            };
        }
        catch
        {
            await transaction.RollbackAsync(ct);
            throw;
        }
    }
}
