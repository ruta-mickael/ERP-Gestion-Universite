using System.Security.Claims;

using erp_univ_back.Features.Utilisateur.Config;
using erp_univ_back.Shared.Exceptions;

namespace erp_univ_back.Features.Utilisateur.Service;

public interface ICurrentUserService
{
    Guid UtilisateurId { get; }

    Guid? EtablissementId { get; }

    IReadOnlyList<string> Roles { get; }

    bool EstSuperAdmin { get; }

    bool EstDansRole(string role);
}

public class CurrentUserService(IHttpContextAccessor accessor) : ICurrentUserService
{
    private ClaimsPrincipal? Utilisateur => accessor.HttpContext?.User;

    public Guid UtilisateurId
    {
        get
        {
            var valeur = Utilisateur?.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!Guid.TryParse(valeur, out var identifiant))
            {
                throw new UnauthorizedException("Utilisateur non authentifié.");
            }

            return identifiant;
        }
    }

    public Guid? EtablissementId
{
    get
    {
        var valeur = Utilisateur?
            .FindFirst("etablissement_id")?.Value;

        if (valeur is null)
            return null;

        if (!Guid.TryParse(valeur, out var identifiant))
        {
            throw new UnauthorizedException(
                "Identifiant d'établissement invalide."
            );
        }

        return identifiant;
    }
}

    public IReadOnlyList<string> Roles =>
        Utilisateur?.FindAll(ClaimTypes.Role).Select(c => c.Value).ToList() ?? [];

    public bool EstSuperAdmin => EstDansRole(UtilisateurRoles.SuperAdmin);

    public bool EstDansRole(string role) =>
        Utilisateur?.IsInRole(role) ?? false;
}
