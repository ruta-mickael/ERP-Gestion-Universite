using FluentValidation;

namespace erp_univ_back.Features.Auth.Login;

public class LoginValidator : AbstractValidator<LoginRequest>
{
    public LoginValidator()
    {
        RuleFor(x => x.Identifiant)
            .NotEmpty()
            .WithMessage("L'identifiant (email ou matricule) est obligatoire.")
            .MaximumLength(150)
            .WithMessage("L'identifiant ne doit pas dépasser 150 caractères.");

        RuleFor(x => x.MotDePasse)
            .NotEmpty()
            .WithMessage("Le mot de passe est obligatoire.")
            .MaximumLength(128)
            .WithMessage("Le mot de passe ne doit pas dépasser 128 caractères.");
    }
}
