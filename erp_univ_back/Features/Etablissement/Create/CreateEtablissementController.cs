namespace erp_univ_back.Features.Etablissement.Create;

using erp_univ_back.Features.Utilisateur.Config;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/etablissements")]
public class CreateEtablissementController(ICreateEtablissementService _createService) : ControllerBase
{
    [HttpPost]
    [Authorize(Policy = AuthorizationPolicies.SuperAdminOnly)]
    [ProducesResponseType(typeof(CreateEtablissementResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateEtablissement([FromBody] CreateEtablissementRequest request, CancellationToken ct)
    {
        var response = await _createService.ExecuteAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created, response);
    }
}