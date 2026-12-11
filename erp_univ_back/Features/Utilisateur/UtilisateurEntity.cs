using erp_univ_back.Features.Etablissement;
using Microsoft.AspNetCore.Identity;

namespace erp_univ_back.Features.Utilisateur;

public class UtilisateurEntity:IdentityUser<Guid>
{
    public Guid? EtablissementId {get;set;} 
    public EtablissementEntity? Etablissement {get;set;}

    public bool EstActive {get;set;} = true;
}
