using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

using erp_univ_back.Shared.Configuration;

namespace erp_univ_back.Features.Utilisateur.Service;

public record TokenGenere(string AccessToken, DateTime ExpiresAt);

public interface IJwtTokenService
{
    Task<TokenGenere> GenererTokenAsync(UtilisateurEntity utilisateur);
}

public class JwtTokenService(
    IOptions<JwtOptions> jwtOptions,
    UserManager<UtilisateurEntity> userManager) : IJwtTokenService
{
    private readonly JwtOptions _jwtOptions = jwtOptions.Value;
    private readonly UserManager<UtilisateurEntity> _userManager = userManager;

    public async Task<TokenGenere> GenererTokenAsync(
        UtilisateurEntity utilisateur)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, utilisateur.Id.ToString()),
            new(ClaimTypes.Name, utilisateur.UserName ?? string.Empty),
            new(ClaimTypes.Email, utilisateur.Email ?? string.Empty),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        if (!string.IsNullOrWhiteSpace(utilisateur.NomComplet))
        {
            claims.Add(new Claim("nom_complet", utilisateur.NomComplet));
        }

        if (!string.IsNullOrWhiteSpace(utilisateur.Matricule))
        {
            claims.Add(new Claim("matricule", utilisateur.Matricule));
        }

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

        var expiresAt = DateTime.UtcNow.AddMinutes(
            _jwtOptions.ExpirationMinutes
        );

        var token = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials
        );

        return new TokenGenere(
            new JwtSecurityTokenHandler().WriteToken(token),
            expiresAt
        );
    }
}
