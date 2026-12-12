namespace erp_univ_back.Features.AnneeAcademique.SetActive;

using erp_univ_back.Features.Utilisateur.Config;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/annees-academiques")]
[Authorize(Policy = AuthorizationPolicies.GestionScolarite)]
public class SetActiveAnneeAcademiqueController(ISetActiveAnneeAcademiqueService _service) : ControllerBase
{
    [HttpPut("{id:guid}/activer")]
    [ProducesResponseType(typeof(SetActiveAnneeAcademiqueResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SetActive([FromRoute] Guid id, CancellationToken ct)
    {
        var response = await _service.ExecuteAsync(id, ct);
        return Ok(response);
    }
}
