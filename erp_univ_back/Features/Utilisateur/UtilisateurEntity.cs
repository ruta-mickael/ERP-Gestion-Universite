using System.ComponentModel.DataAnnotations;
using erp_univ_back.Features.Etablissement;
using Microsoft.AspNetCore.Identity;

namespace erp_univ_back.Features.Utilisateur;

public class UtilisateurEntity : IdentityUser<Guid>
{
    [MaxLength(150)]
    public string? NomComplet { get; set; }

    /// <summary>
    /// Identifiant métier optionnel (ex. ETU-2026-00001, PROF-2026-00001).
    /// Permet une connexion par matricule en plus de l'email.
    /// </summary>
    [MaxLength(60)]
    public string? Matricule { get; set; }

    [MaxLength(20)]
    public string? Telephone { get; set; }

    public Guid? EtablissementId { get; set; }
    public EtablissementEntity? Etablissement { get; set; }

    public bool EstActive { get; set; } = true;
}
