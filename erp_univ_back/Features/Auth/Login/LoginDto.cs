using erp_univ_back.Features.Auth.Shared;

namespace erp_univ_back.Features.Auth.Login;


public record LoginRequest(
    string Identifiant,
    string MotDePasse
);

public record LoginResponse(
    string AccessToken,
    DateTime ExpiresAt,
    UtilisateurConnecteDto Utilisateur
);
