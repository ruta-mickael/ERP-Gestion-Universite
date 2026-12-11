namespace erp_univ_back.Features.Utilisateur.Config;

public static class AuthorizationPolicies
{
    public const string SuperAdminOnly = "SuperAdminOnly";

    public const string AdminEtablissementOnly = "AdminEtablissementOnly";

    public const string GestionScolarite = "GestionScolarite";

    public const string GestionFinances = "GestionFinances";

    public const string Enseignant = "Enseignant";
}
