using erp_univ_back.Features.Utilisateur;
using erp_univ_back.Features.Utilisateur.Service;
using erp_univ_back.Shared.Exceptions;
using FluentValidation;
using Microsoft.AspNetCore.Identity;

namespace erp_univ_back.Features.Auth.ChangerMotDePasse;

public interface IChangerMotDePasseService
{
    Task ExecuteAsync(
        ChangerMotDePasseRequest request,
        CancellationToken ct = default
    );
}

public class ChangerMotDePasseService(
    UserManager<UtilisateurEntity> _userManager,
    ICurrentUserService _currentUserService,
    IValidator<ChangerMotDePasseRequest> _validator) : IChangerMotDePasseService
{
    public async Task ExecuteAsync(
        ChangerMotDePasseRequest request,
        CancellationToken ct = default)
    {
        var validation = await _validator.ValidateAsync(request, ct);

        if (!validation.IsValid)
        {
            throw new BadRequestException(
                validation.Errors.First().ErrorMessage
            );
        }

        var utilisateur = await _userManager.FindByIdAsync(
            _currentUserService.UtilisateurId.ToString()
        );

        if (utilisateur is null || !utilisateur.EstActive)
        {
            throw new UnauthorizedException("Utilisateur introuvable ou désactivé.");
        }

        var resultat = await _userManager.ChangePasswordAsync(
            utilisateur,
            request.AncienMotDePasse,
            request.NouveauMotDePasse
        );

        if (!resultat.Succeeded)
        {
            throw new BadRequestException(
                string.Join(" ", resultat.Errors.Select(e => e.Description))
            );
        }
    }
}
