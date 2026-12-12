using FluentValidation;

namespace erp_univ_back.Features.Auth.ChangerMotDePasse;

public class ChangerMotDePasseValidator : AbstractValidator<ChangerMotDePasseRequest>
{
    public ChangerMotDePasseValidator()
    {
        RuleFor(x => x.AncienMotDePasse)
            .NotEmpty().WithMessage("L'ancien mot de passe est obligatoire.")
            .MaximumLength(128).WithMessage("L'ancien mot de passe ne doit pas dépasser 128 caractères.");

        RuleFor(x => x.NouveauMotDePasse)
            .NotEmpty().WithMessage("Le nouveau mot de passe est obligatoire.")
            .MinimumLength(8).WithMessage("Le nouveau mot de passe doit contenir au moins 8 caractères.")
            .MaximumLength(128).WithMessage("Le nouveau mot de passe ne doit pas dépasser 128 caractères.")
            .NotEqual(x => x.AncienMotDePasse)
            .WithMessage("Le nouveau mot de passe doit être différent de l'ancien.");
    }
}
