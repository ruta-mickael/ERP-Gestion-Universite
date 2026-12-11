
using Microsoft.AspNetCore.Identity;

namespace erp_univ_back.Features.Utilisateur.Config;

public static class RoleSeeder
{
    public static async Task InitialiserAsync(
        IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();

        var roleManager = scope.ServiceProvider
            .GetRequiredService<RoleManager<IdentityRole<Guid>>>();

        string[] roles =
        [
            UtilisateurRoles.SuperAdmin,
            UtilisateurRoles.AdminEtablissement,
            UtilisateurRoles.Professeur,
            UtilisateurRoles.Etudiant,
            UtilisateurRoles.Comptable,
            UtilisateurRoles.Secretaire
        ];

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                var resultat = await roleManager.CreateAsync(
                    new IdentityRole<Guid>(role)
                );

                if (!resultat.Succeeded)
                {
                    var erreurs = string.Join(
                        ", ",
                        resultat.Errors.Select(e => e.Description)
                    );

                    throw new InvalidOperationException(
                        $"Impossible de créer le rôle {role} : {erreurs}"
                    );
                }
            }
        }
    }
}