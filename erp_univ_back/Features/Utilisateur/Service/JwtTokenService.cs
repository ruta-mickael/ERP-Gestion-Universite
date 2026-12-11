using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

using erp_univ_back.Shared.Configuration;

namespace erp_univ_back.Features.Utilisateur.Service;

interface IJwtTokenService
{
    Task<string> GenererTokenAsync(UtilisateurEntity utilisateur);
}
public class JwtTokenService(
    IOptions<JwtOptions> jwtOptions,
    UserManager<UtilisateurEntity> userManager) : IJwtTokenService
{
    private readonly JwtOptions _jwtOptions = jwtOptions.Value;
    private readonly UserManager<UtilisateurEntity> _userManager = userManager;

    public async Task<string> GenererTokenAsync(
        UtilisateurEntity utilisateur)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, utilisateur.Id.ToString()),
            new(ClaimTypes.Name, utilisateur.UserName ?? string.Empty),
            new(ClaimTypes.Email, utilisateur.Email ?? string.Empty)
        };

        // Ajouter l'établissement si l'utilisateur en possède un.
        if (utilisateur.EtablissementId.HasValue)
        {
            claims.Add(new Claim(
                "etablissement_id",
                utilisateur.EtablissementId.Value.ToString()
            ));
        }

        // Récupérer les rôles Identity de l'utilisateur.
        var roles = await _userManager.GetRolesAsync(utilisateur);

        foreach (var role in roles)
        {
            claims.Add(new Claim(ClaimTypes.Role, role));
        }

        var key = new SymmetricSecurityKey(
            Convert.FromBase64String(_jwtOptions.SecretKey)
        );

        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );

        var token = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(
                _jwtOptions.ExpirationMinutes
            ),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
