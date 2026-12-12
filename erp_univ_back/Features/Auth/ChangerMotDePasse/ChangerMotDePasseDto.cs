namespace erp_univ_back.Features.Auth.ChangerMotDePasse;

public record ChangerMotDePasseRequest(
    string AncienMotDePasse,
    string NouveauMotDePasse
);
