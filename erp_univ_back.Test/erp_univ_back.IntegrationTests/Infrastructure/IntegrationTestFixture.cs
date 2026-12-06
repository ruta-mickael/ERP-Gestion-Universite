using System;
using Microsoft.Extensions.Configuration;

namespace erp_univ_back.IntegrationTests.Infrastructure;

public class IntegrationTestFixture
{
    public CustomWebApplicationFactory factory {get;}

    public IntegrationTestFixture()
    {
        var configuration = new ConfigurationBuilder()
            .AddUserSecrets<IntegrationTestFixture>()
            .Build();
        
        var connectionString = configuration.GetConnectionString("TestConnection");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "La chaîne de connexion TestConnection est introuvable dans User Secrets."
            );
        }

        factory = new CustomWebApplicationFactory(connectionString);
 
    }

    public void Dispose()
    {
        factory.Dispose();
    }
}
