namespace erp_univ_back.Features.Etablissement.Create;


public record CreateEtablissementRequest(
    string Nom,
    string Sigle,
    string Code,
    TypeEtablissement Type,
    string Email,
    string Telephone,
    string Adresse,
    string Ville,
    string Pays = "Madagascar",
    string? CodePostal = null,
    string? SiteWeb = null,
    string? Logo = null,
    string? Description = null,
    StatusEtablissement Statut = StatusEtablissement.Actif,

    // Compte administrateur créé en même temps que l'établissement.
    string? AdminEmail = null,
    string? AdminNomComplet = null,
    string? AdminTelephone = null
);

public record CreateEtablissementResponse(
    Guid Id,
    string Nom,
    string Adresse,
    string? CodePostal,
    string Ville,
    string Pays,
    string Telephone,
    string Email,
    string? SiteWeb,
    string? Logo,
    string Sigle,
    string Code,
    string? Description,
    TypeEtablissement Type,
    StatusEtablissement Statut,
    DateTime DateCreation,
    DateTime DateModification,

    // Renseignés lors de la création du premier administrateur.
    // Le mot de passe temporaire n'est visible qu'une seule fois.
    Guid? AdminId = null,
    string? AdminEmail = null,
    string? AdminMotDePasseTemporaire = null
);
