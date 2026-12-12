using System;

namespace erp_univ_back.Features.Utilisateur.Config;

public static class UtilisateurRoles
{
    public const string SuperAdmin = "SuperAdmin";
    public const string AdminEtablissement = "AdminEtablissement";
    public const string Professeur = "Professeur";
    public const string Etudiant = "Etudiant";
    public const string Comptable = "Comptable";
    public const string Secretaire = "Secretaire";

    /// <summary>
    /// Rôles qui peuvent être attribués à un compte rattaché à un établissement.
    /// Le SuperAdmin est volontairement exclu : il ne peut être créé que par seed.
    /// </summary>
    public static bool EstRoleEtablissement(string? role) =>
        role is AdminEtablissement
            or Professeur
            or Etudiant
            or Comptable
            or Secretaire;
}
