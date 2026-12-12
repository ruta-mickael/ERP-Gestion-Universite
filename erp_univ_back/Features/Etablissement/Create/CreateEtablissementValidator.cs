using FluentValidation;

namespace erp_univ_back.Features.Etablissement.Create;

public class CreateEtablissementValidator : AbstractValidator<CreateEtablissementRequest>
{
    public CreateEtablissementValidator()
    {
        RuleFor(x => x.Nom)
            .NotEmpty().WithMessage("Le nom de l'établissement ne peut pas être vide.")
            .MaximumLength(200).WithMessage("Le nom de l'établissement ne peut pas dépasser 200 caractères.");

        RuleFor(x => x.Sigle)
            .NotEmpty().WithMessage("Le sigle de l'établissement ne peut pas être vide.")
            .MaximumLength(30).WithMessage("Le sigle de l'établissement ne peut pas dépasser 20 caractères.");

        RuleFor(x => x.Code)
            .NotEmpty().WithMessage("Le code de l'établissement ne peut pas être vide.")
            .Matches("^[A-Za-z0-9]{2,20}$")
            .WithMessage("Le code doit contenir de 2 à 20 lettres ou chiffres, sans espaces ni accents.");

        RuleFor(x => x.Type)
            .IsInEnum().WithMessage("Le type de l'établissement n'est pas valide.");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("L'email de l'établissement ne peut pas être vide.")
            .MaximumLength(100).WithMessage("L'email de l'établissement ne peut pas dépasser 100 caractères.")
            .Matches(@"^[^@\s]+@[^@\s]+\.[^@\s]+$")
            .WithMessage("L'email doit contenir une extension valide (ex: .com, .mg).");

        RuleFor(x => x.Telephone)
            .NotEmpty().WithMessage("Le numéro de téléphone de l'établissement ne peut pas être vide.")
            .MaximumLength(20).WithMessage("Le numéro de téléphone ne peut pas dépasser 20 caractères.")
            .Matches(@"^\+?[0-9 ]{8,20}$")
            .WithMessage("Le numéro de téléphone doit contenir uniquement des chiffres et des espaces (avec un '+' possible au début).");

        RuleFor(x => x.Adresse)
            .NotEmpty().WithMessage("L'adresse de l'établissement ne peut pas être vide.")
            .MaximumLength(200).WithMessage("L'adresse de l'établissement ne peut pas dépasser 200 caractères.");

        RuleFor(x => x.Ville)
            .NotEmpty().WithMessage("La ville de l'établissement ne peut pas être vide.")
            .MaximumLength(50).WithMessage("La ville de l'établissement ne peut pas dépasser 50 caractères.");

        RuleFor(x => x.Pays)
            .NotEmpty().WithMessage("Le pays de l'établissement ne peut pas être vide.")
            .MaximumLength(100).WithMessage("Le pays de l'établissement ne peut pas dépasser 100 caractères.");

        // Optionnels : validés seulement s'ils sont renseignés
        RuleFor(x => x.CodePostal)
            .MaximumLength(10).WithMessage("Le code postal ne peut pas dépasser 10 caractères.")
            .When(x => !string.IsNullOrWhiteSpace(x.CodePostal));

        RuleFor(x => x.SiteWeb)
            .MaximumLength(100).WithMessage("Le site web ne peut pas dépasser 100 caractères.")
            .Must(u => Uri.TryCreate(u, UriKind.Absolute, out var uri)
                       && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
            .WithMessage("Le site web doit être une URL valide commençant par http:// ou https://.")
            .When(x => !string.IsNullOrWhiteSpace(x.SiteWeb));

        RuleFor(x => x.Logo)
            .MaximumLength(200).WithMessage("Le logo ne peut pas dépasser 200 caractères.")
            .When(x => !string.IsNullOrWhiteSpace(x.Logo));

        RuleFor(x => x.Description)
            .MaximumLength(500).WithMessage("La description ne peut pas dépasser 500 caractères.")
            .When(x => !string.IsNullOrWhiteSpace(x.Description));

        RuleFor(x => x.Statut)
            .IsInEnum().WithMessage("Le statut de l'établissement n'est pas valide.");

        // --- Compte administrateur initial ---
        RuleFor(x => x.AdminEmail)
            .NotEmpty().WithMessage("L'email de l'administrateur est obligatoire.")
            .MaximumLength(100).WithMessage("L'email de l'administrateur ne peut pas dépasser 100 caractères.")
            .EmailAddress().WithMessage("L'email de l'administrateur n'est pas valide.");

        RuleFor(x => x.AdminNomComplet)
            .NotEmpty().WithMessage("Le nom complet de l'administrateur est obligatoire.")
            .MaximumLength(150).WithMessage("Le nom complet de l'administrateur ne peut pas dépasser 150 caractères.");

        RuleFor(x => x.AdminTelephone)
            .MaximumLength(20).WithMessage("Le téléphone de l'administrateur ne peut pas dépasser 20 caractères.")
            .Matches(@"^\+?[0-9 ]{8,20}$")
            .WithMessage("Le téléphone de l'administrateur doit contenir uniquement des chiffres et des espaces (avec un '+' possible au début).")
            .When(x => !string.IsNullOrWhiteSpace(x.AdminTelephone));
    }
}