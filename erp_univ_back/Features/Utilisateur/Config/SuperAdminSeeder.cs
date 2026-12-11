
using Microsoft.AspNetCore.Identity;

namespace erp_univ_back.Features.Utilisateur.Config;

public static class SuperAdminSeeder
{
    public static async Task InitialiserAsync(
        IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();

        var services = scope.ServiceProvider;

        var userManager = services
            .GetRequiredService<UserManager<UtilisateurEntity>>();

        var configuration = services
            .GetRequiredService<IConfiguration>();

        var logger = services
            .GetRequiredService<ILoggerFactory>()
            .CreateLogger("SuperAdminSeeder");

        var email = configuration["Seed:SuperAdminEmail"]?.Trim();
        var motDePasse = configuration["Seed:SuperAdminPassword"];
        var nomComplet = configuration["Seed:SuperAdminNomComplet"]
            ?? "Super Administrateur";

        // Matricule optionnel du SuperAdmin. La clé peut être absente
        // (aucun changement) ou présente et vide (efface la valeur).
        var matriculeSection = configuration.GetSection(
            "Seed:SuperAdminMatricule"
        );

        var matricule = matriculeSection.Exists()
            && !string.IsNullOrWhiteSpace(matriculeSection.Value)
                ? matriculeSection.Value.Trim().ToUpperInvariant()
                : null;

        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(motDePasse))
        {
            logger.LogWarning(
                "Seed du SuperAdmin ignoré : renseignez " +
                "'Seed:SuperAdminEmail' et 'Seed:SuperAdminPassword' " +
                "dans les User Secrets."
            );

            return;
        }

        var utilisateur = await userManager.FindByEmailAsync(email);

        if (utilisateur is null)
        {
            utilisateur = new UtilisateurEntity
            {
                UserName = email,
                Email = email,
                NomComplet = nomComplet,
                Matricule = matricule,
                EtablissementId = null,
                EstActive = true,
                EmailConfirmed = true,
                LockoutEnabled = true
            };

            var creation = await userManager.CreateAsync(
                utilisateur,
                motDePasse
            );

            if (!creation.Succeeded)
            {
                var erreurs = string.Join(
                    ", ",
                    creation.Errors.Select(e => e.Description)
                );

                throw new InvalidOperationException(
                    $"Impossible de créer le SuperAdmin '{email}' : {erreurs}"
                );
            }

            var ajoutRole = await userManager.AddToRoleAsync(
                utilisateur,
                UtilisateurRoles.SuperAdmin
            );

            if (!ajoutRole.Succeeded)
            {
                var erreurs = string.Join(
                    ", ",
                    ajoutRole.Errors.Select(e => e.Description)
                );

                throw new InvalidOperationException(
                    $"Impossible d'attribuer le rôle SuperAdmin " +
                    $"à '{email}' : {erreurs}"
                );
            }

            logger.LogInformation(
                "SuperAdmin '{Email}' créé et rôle attribué.",
                email
            );

            return;
        }

        if (utilisateur.EtablissementId is not null)
        {
            throw new InvalidOperationException(
                $"Le compte '{email}' est associé à un établissement. " +
                "Il ne peut pas être utilisé comme SuperAdmin global."
            );
        }

        if (!await userManager.IsInRoleAsync(
                utilisateur,
                UtilisateurRoles.SuperAdmin))
        {
            throw new InvalidOperationException(
                $"Le compte '{email}' existe déjà, mais ne possède pas " +
                "le rôle SuperAdmin. Vérifiez ce compte manuellement."
            );
        }

        if (!utilisateur.LockoutEnabled)
        {
            utilisateur.LockoutEnabled = true;
            await userManager.UpdateAsync(utilisateur);
        }

        if (matriculeSection.Exists() && utilisateur.Matricule != matricule)
        {
            utilisateur.Matricule = matricule;

            var miseAJour = await userManager.UpdateAsync(utilisateur);

            if (!miseAJour.Succeeded)
            {
                var erreurs = string.Join(
                    ", ",
                    miseAJour.Errors.Select(e => e.Description)
                );

                throw new InvalidOperationException(
                    $"Impossible de mettre à jour le matricule du " +
                    $"SuperAdmin '{email}' : {erreurs}"
                );
            }
        }

        logger.LogInformation(
            "Le compte SuperAdmin '{Email}' existe déjà et est valide.",
            email
        );
    }
}
