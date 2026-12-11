namespace erp_univ_back.Features.Auth.Shared;

/// <summary>
/// Représentation de l'utilisateur authentifié renvoyée au front.
/// Ne contient jamais de données sensibles (hash, token de sécurité, etc.).
/// </summary>
public record UtilisateurConnecteDto(
    Guid Id,
    string? Email,
    string? NomComplet,
    string? Matricule,
    Guid? EtablissementId,
    IReadOnlyList<string> Roles,
    bool EstSuperAdmin
);
