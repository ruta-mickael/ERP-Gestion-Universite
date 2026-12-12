using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace erp_univ_back.Features.Auth.ChangerMotDePasse;

[ApiController]
[Route("api/auth")]
public class ChangerMotDePasseController(
    IChangerMotDePasseService _service) : ControllerBase
{
    [HttpPost("changer-mot-de-passe")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> ChangerMotDePasse(
        [FromBody] ChangerMotDePasseRequest request,
        CancellationToken ct)
    {
        await _service.ExecuteAsync(request, ct);
        return NoContent();
    }
}
