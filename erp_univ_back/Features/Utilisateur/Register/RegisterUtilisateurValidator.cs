using erp_univ_back.Features.Utilisateur.Config;
using FluentValidation;

namespace erp_univ_back.Features.Utilisateur.Register;

public class RegisterUtilisateurValidator : AbstractValidator<RegisterUtilisateurRequest>
{
    public RegisterUtilisateurValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("L'email est obligatoire.")
            .MaximumLength(100).WithMessage("L'email ne peut pas dépasser 100 caractères.")
            .EmailAddress().WithMessage("L'email n'est pas valide.");

        RuleFor(x => x.NomComplet)
            .NotEmpty().WithMessage("Le nom complet est obligatoire.")
            .MaximumLength(150).WithMessage("Le nom complet ne peut pas dépasser 150 caractères.");

        RuleFor(x => x.Telephone)
            .MaximumLength(20).WithMessage("Le téléphone ne peut pas dépasser 20 caractères.")
            .Matches(@"^\+?[0-9 ]{8,20}$")
            .WithMessage("Le téléphone doit contenir uniquement des chiffres et des espaces (avec un '+' possible au début).")
            .When(x => !string.IsNullOrWhiteSpace(x.Telephone));

        RuleFor(x => x.EtablissementId)
            .NotEmpty().WithMessage("L'établissement est obligatoire.");

        RuleFor(x => x.Role)
            .NotEmpty().WithMessage("Le rôle est obligatoire.")
            .Must(UtilisateurRoles.EstRoleEtablissement)
            .WithMessage("Le rôle doit être un rôle d'établissement valide (AdminEtablissement, Secretaire, Comptable, Professeur ou Etudiant).");
    }
}
