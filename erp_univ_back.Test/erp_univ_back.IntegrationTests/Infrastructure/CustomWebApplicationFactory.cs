
using System;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace erp_univ_back.IntegrationTests.Infrastructure;

public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly string _testingConnectionString;

    public CustomWebApplicationFactory(string testingConnectionString)
    {
        if (string.IsNullOrWhiteSpace(testingConnectionString))
        {
            throw new ArgumentException(
                "La chaîne de connexion de test est obligatoire.",
                nameof(testingConnectionString)
            );
        }

        _testingConnectionString = testingConnectionString;
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.UseSetting(
            "ConnectionStrings:DefaultConnection",
            _testingConnectionString
        );
    }
}
