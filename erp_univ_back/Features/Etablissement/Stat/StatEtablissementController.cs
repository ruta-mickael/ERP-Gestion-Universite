namespace erp_univ_back.Features.Etablissement.Stat;

using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/etablissements")]
public class StatEtablissementController(IStatEtablissement _service) : ControllerBase
{
    [HttpGet("stat")]
    [ProducesResponseType(typeof(StatEtablissementResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetStat()
    {
        var result = await _service.ExecuteAsync();
        return Ok(result);
    }
}