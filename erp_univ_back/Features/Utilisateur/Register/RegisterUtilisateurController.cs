using erp_univ_back.Features.Utilisateur.Config;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace erp_univ_back.Features.Utilisateur.Register;

/// <summary>
/// Permet au SuperAdmin de créer un compte dans un établissement existant
/// (par exemple pour rattacher un premier administrateur à EMIT ou ENI).
/// </summary>
[ApiController]
[Route("api/utilisateurs")]
public class RegisterUtilisateurController(
    IRegisterUtilisateurService _service) : ControllerBase
{
    [HttpPost]
    [Authorize(Policy = AuthorizationPolicies.SuperAdminOnly)]
    [ProducesResponseType(typeof(RegisterUtilisateurResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Register(
        [FromBody] RegisterUtilisateurRequest request,
        CancellationToken ct)
    {
        var response = await _service.ExecuteAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created, response);
    }
}
