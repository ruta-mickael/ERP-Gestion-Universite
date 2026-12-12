namespace erp_univ_back.Features.Utilisateur.Service;

/// <summary>
/// Canal utilisé pour transmettre le mot de passe initial à l'utilisateur.
/// </summary>
public enum ModeDistributionIdentifiants
{
    /// <summary>V1 : le mot de passe est renvoyé une seule fois au front.</summary>
    AffichageUnique,

    /// <summary>V2 : le mot de passe est envoyé par email.</summary>
    Email
}

public record DistributionIdentifiantsResult(
    ModeDistributionIdentifiants Mode,
    string? MotDePasseTemporaire
);

/// <summary>
/// Abstraction du canal de livraison des identifiants.
/// Permet de passer de l'affichage unique à l'email sans modifier
/// le service d'enregistrement.
/// </summary>
public interface IDistributionIdentifiantsService
{
    Task<DistributionIdentifiantsResult> DistribuerAsync(
        UtilisateurEntity utilisateur,
        string motDePasse,
        CancellationToken ct = default);
}

/// <summary>
/// Implémentation V1 : le mot de passe est renvoyé à l'appelant
/// pour être affiché une seule fois par le front.
/// Il n'est jamais stocké en clair.
/// </summary>
public class AffichageUniqueDistributionIdentifiantsService
    : IDistributionIdentifiantsService
{
    public Task<DistributionIdentifiantsResult> DistribuerAsync(
        UtilisateurEntity utilisateur,
        string motDePasse,
        CancellationToken ct = default)
    {
        // Aucun envoi dans cette implémentation : le mot de passe reste
        // uniquement dans la réponse HTTP. Une implémentation Email
        // pourra être branchée plus tard sans changer l'appelant.
        _ = utilisateur;

        return Task.FromResult(
            new DistributionIdentifiantsResult(
                ModeDistributionIdentifiants.AffichageUnique,
                motDePasse
            )
        );
    }
}
