using System;
using System.Net;
using erp_univ_back.IntegrationTests.Infrastructure;

namespace erp_univ_back.IntegrationTests.Tests;

public class ApplicationTest(IntegrationTestFixture fixture) : IClassFixture<IntegrationTestFixture>
{
    private readonly HttpClient _httpClient = fixture.Factory.CreateClient();
    
    [Fact]
    public async Task AppDoitRetourneErreur()
    {
        // Given
        var url = "/route-inexistante-pour-test";
    
        // When
        var response = await _httpClient.GetAsync(url);
    
        // Then
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}

