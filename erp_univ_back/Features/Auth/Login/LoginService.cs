using erp_univ_back.Features.Auth.Shared;
using erp_univ_back.Features.Etablissement;
using erp_univ_back.Features.Utilisateur;
using erp_univ_back.Features.Utilisateur.Config;
using erp_univ_back.Features.Utilisateur.Service;
using erp_univ_back.Shared.Data;
using erp_univ_back.Shared.Exceptions;
using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace erp_univ_back.Features.Auth.Login;

public interface ILoginService
{
    Task<LoginResponse> ExecuteAsync(
        LoginRequest request,
        CancellationToken ct = default
    );
}

public class LoginService(
    ErpUnivDbContext _db,
    UserManager<UtilisateurEntity> _userManager,
    SignInManager<UtilisateurEntity> _signInManager,
    IJwtTokenService _jwtTokenService,
    IValidator<LoginRequest> _validator) : ILoginService
{
    public async Task<LoginResponse> ExecuteAsync(
        LoginRequest request,
        CancellationToken ct = default)
    {
        var validation = await _validator.ValidateAsync(request, ct);

        if (!validation.IsValid)
        {
            throw new BadRequestException(
                validation.Errors.First().ErrorMessage
            );
        }

        var identifiant = request.Identifiant.Trim();

        // Message générique : ne jamais révéler si le compte existe.
        var utilisateur = await TrouverUtilisateurAsync(identifiant, ct) ?? throw new UnauthorizedException("Identifiants invalides.");

        var resultat = await _signInManager.CheckPasswordSignInAsync(
            utilisateur,
            request.MotDePasse,
            lockoutOnFailure: true
        );

        if (resultat.IsLockedOut)
        {
            throw new UnauthorizedException(
                "Trop de tentatives échouées. Réessayez dans quelques minutes."
            );
        }

        if (!resultat.Succeeded)
        {
            throw new UnauthorizedException("Identifiants invalides.");
        }

        // L'état du compte n'est vérifié qu'après validation du mot de passe,
        // pour ne pas permettre l'énumération des comptes désactivés.
        if (!utilisateur.EstActive)
        {
            throw new UnauthorizedException(
                "Ce compte est désactivé. Contactez votre administrateur."
            );
        }

        await VerifierEtablissementAsync(utilisateur, ct);

        var roles = await _userManager.GetRolesAsync(utilisateur);
        var token = await _jwtTokenService.GenererTokenAsync(utilisateur);

        var dto = new UtilisateurConnecteDto(
            utilisateur.Id,
            utilisateur.Email,
            utilisateur.NomComplet,
            utilisateur.Matricule,
            utilisateur.EtablissementId,
            [.. roles],
            roles.Contains(UtilisateurRoles.SuperAdmin)
        );

        return new LoginResponse(
            token.AccessToken,
            token.ExpiresAt,
            dto
        );
    }


    private async Task<UtilisateurEntity?> TrouverUtilisateurAsync(
        string identifiant,
        CancellationToken ct)
    {
        if (identifiant.Contains('@'))
        {
            return await _userManager.FindByEmailAsync(identifiant);
        }

        var normalise = identifiant.ToUpperInvariant();

        return await _db.Users.FirstOrDefaultAsync(
            u => u.Matricule == normalise
                 || u.NormalizedUserName == normalise
                 || u.UserName == identifiant,
            ct
        );
    }

    private async Task VerifierEtablissementAsync(
        UtilisateurEntity utilisateur,
        CancellationToken ct)
    {
        if (!utilisateur.EtablissementId.HasValue)
        {
            // Compte global (SuperAdmin) : aucun établissement à vérifier.
            return;
        }

        var statut = await _db.Etablissements
            .AsNoTracking()
            .Where(e => e.Id == utilisateur.EtablissementId.Value)
            .Select(e => (StatusEtablissement?)e.Statut)
            .FirstOrDefaultAsync(ct);

        if (statut is null || statut != StatusEtablissement.Actif)
        {
            throw new UnauthorizedException(
                "Votre établissement est inactif ou suspendu."
            );
        }
    }
}
