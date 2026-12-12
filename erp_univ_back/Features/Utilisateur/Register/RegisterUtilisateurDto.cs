using erp_univ_back.Features.Utilisateur.Service;

namespace erp_univ_back.Features.Utilisateur.Register;

/// <summary>
/// Demande d'enregistrement d'un compte rattaché à un établissement.
/// Le mot de passe n'est jamais fourni par l'appelant : il est généré
/// par le backend puis distribué une seule fois.
/// </summary>
public record RegisterUtilisateurRequest(
    string Email,
    string NomComplet,
    string? Telephone,
    Guid EtablissementId,
    string Role
);

/// <summary>
/// Résultat de l'enregistrement. <see cref="MotDePasseTemporaire"/>
/// n'est renseigné qu'avec le mode <see cref="ModeDistributionIdentifiants.AffichageUnique"/>.
/// </summary>
public record RegisterUtilisateurResponse(
    Guid Id,
    string Email,
    string? NomComplet,
    string? Telephone,
    Guid EtablissementId,
    IReadOnlyList<string> Roles,
    string? MotDePasseTemporaire,
    ModeDistributionIdentifiants ModeDistribution
);
