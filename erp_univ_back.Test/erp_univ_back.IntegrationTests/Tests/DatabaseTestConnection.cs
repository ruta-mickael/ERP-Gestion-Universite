using System;
using erp_univ_back.IntegrationTests.Infrastructure;
using erp_univ_back.Shared.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace erp_univ_back.IntegrationTests.Tests;

public class DatabaseTestConnection(IntegrationTestFixture fixture) : IClassFixture<IntegrationTestFixture>
{
    [Fact]
    public async Task BdDoitEtreAccessibleAsync()
    {
        // Given
        using var scope = fixture.Factory.Services.CreateScope();
        
         var dbContext = scope.ServiceProvider
            .GetRequiredService<ErpUnivDbContext>();
    
        // When
        var canConnect = await dbContext.Database.CanConnectAsync();

        var cycles = await dbContext.Cycles.ToListAsync();
    
        // Then

        Assert.True(canConnect);
        Assert.Equal(3,cycles.Count);
    }
}
