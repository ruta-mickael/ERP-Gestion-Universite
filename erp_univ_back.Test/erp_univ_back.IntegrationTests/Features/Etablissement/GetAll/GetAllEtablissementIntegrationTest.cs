using System;
using System.Net;
using System.Net.Http.Json;
using erp_univ_back.Features.Etablissement.GetAll;
using erp_univ_back.IntegrationTests.Infrastructure;
using erp_univ_back.Shared.Responses;

namespace erp_univ_back.IntegrationTests.Features.Etablissement.GetAll;

public class GetAllEtablissementIntegrationTest(IntegrationTestFixture fixture):IClassFixture<IntegrationTestFixture>
{
    [Fact]
    public async Task DoitRetourneSansErreurSansParametres()
    {
        // Given
        var client = fixture.Factory.CreateClient();
    
        // When
        var res = await  client.GetAsync("/api/etablissements");
        var resultat =await res.Content.ReadFromJsonAsync<PagedResponse<GetAllEtablissementResponse>>();

        // Then
        Assert.Equal(HttpStatusCode.OK,res.StatusCode);

        Assert.NotNull(resultat);
        Assert.Equal(1, resultat.Page);
        Assert.Equal(10, resultat.TaillePage);
        Assert.NotNull(resultat.Elements);
    }

    [Fact]
public async Task GetAll_PageDeux_RetourneLesInformationsDePagination()
{
    // Arrange
    var client = fixture.Factory.CreateClient();

    // Act
    var response = await client.GetAsync(
        "/api/etablissements?Page=2&TaillePage=5"
    );

    var resultat = await response.Content
        .ReadFromJsonAsync<PagedResponse<GetAllEtablissementResponse>>();

    // Assert
    Assert.Equal(HttpStatusCode.OK, response.StatusCode);

    Assert.NotNull(resultat);
    Assert.Equal(2, resultat.Page);
    Assert.Equal(5, resultat.TaillePage);
    Assert.True(resultat.Elements.Count() <= 5);
}
}
