
using Scalar.AspNetCore;

using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

using System.Security.Claims;
using System.Text.Json;
using System.Text.Json.Serialization;

using FluentValidation;
using Mapster;

using erp_univ_back.Shared.Data;
using erp_univ_back.Shared.Middlewares;
using erp_univ_back.Shared.Configuration;
using erp_univ_back.Features.Utilisateur;
using erp_univ_back.Features.Utilisateur.Config;

var builder = WebApplication.CreateBuilder(args);

// -----CONFIGURATION------------

// Configuration JWT
var jwtSection = builder.Configuration.GetSection(JwtOptions.SectionName);

var jwtOptions = jwtSection.Get<JwtOptions>()
    ?? throw new InvalidOperationException(
        "La configuration JWT est absente."
    );

if (string.IsNullOrWhiteSpace(jwtOptions.SecretKey) ||
    string.IsNullOrWhiteSpace(jwtOptions.Issuer) ||
    string.IsNullOrWhiteSpace(jwtOptions.Audience))
{
    throw new InvalidOperationException(
        "La configuration JWT est incomplète."
    );
}

byte[] jwtKeyBytes;

try
{
    jwtKeyBytes = Convert.FromBase64String(jwtOptions.SecretKey);
}
catch (FormatException)
{
    throw new InvalidOperationException(
        "La clé secrète JWT doit être au format Base64."
    );
}

if (jwtKeyBytes.Length < 32)
{
    throw new InvalidOperationException(
        "La clé secrète JWT doit contenir au moins 32 octets."
    );
}

builder.Services.Configure<JwtOptions>(jwtSection);


// ----------------BASE DE DONNÉES

builder.Services.AddDbContext<ErpUnivDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

// ----------------IDENTITY

builder.Services.AddIdentityCore<UtilisateurEntity>(options =>
{
    options.Password.RequiredLength = 8;
    options.Password.RequireDigit = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireNonAlphanumeric = false;

    options.User.RequireUniqueEmail = true;

    // Verrouillage temporaire du compte après plusieurs échecs de connexion.
    options.Lockout.AllowedForNewUsers = true;
    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);

})
.AddRoles<IdentityRole<Guid>>()
.AddEntityFrameworkStores<ErpUnivDbContext>()
.AddSignInManager()
.AddDefaultTokenProviders();


// ----------------AUTHENTIFICATION JWT ET AUTORISATION

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme =
            JwtBearerDefaults.AuthenticationScheme;

        options.DefaultChallengeScheme =
            JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(jwtKeyBytes),

            ValidateIssuer = true,
            ValidIssuer = jwtOptions.Issuer,

            ValidateAudience = true,
            ValidAudience = jwtOptions.Audience,

            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,

            // Indique à ASP.NET Core quels claims portent l'identité
            // et les rôles, pour que User.Identity.Name et IsInRole
            // fonctionnent avec les claims émis par JwtTokenService.
            NameClaimType = ClaimTypes.Name,
            RoleClaimType = ClaimTypes.Role
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy(
        AuthorizationPolicies.SuperAdminOnly,
        policy => policy.RequireRole(UtilisateurRoles.SuperAdmin)
    );

    options.AddPolicy(
        AuthorizationPolicies.AdminEtablissementOnly,
        policy => policy.RequireRole(UtilisateurRoles.AdminEtablissement)
    );

    options.AddPolicy(
        AuthorizationPolicies.GestionScolarite,
        policy => policy.RequireRole(
            UtilisateurRoles.AdminEtablissement,
            UtilisateurRoles.Secretaire
        )
    );

    options.AddPolicy(
        AuthorizationPolicies.GestionFinances,
        policy => policy.RequireRole(
            UtilisateurRoles.AdminEtablissement,
            UtilisateurRoles.Comptable
        )
    );

    options.AddPolicy(
        AuthorizationPolicies.Enseignant,
        policy => policy.RequireRole(UtilisateurRoles.Professeur)
    );
});


// ----------------INJECTION DES DÉPENDANCES

builder.Services.AddHttpContextAccessor();

builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services.Scan(scan => scan
    .FromAssemblyOf<Program>()
    .AddClasses(classes => classes.Where(c =>
        c.Name.EndsWith("Service") ||
        c.Name.EndsWith("Repository") ||
        c.Name.EndsWith("Generator")))
    .AsImplementedInterfaces()
    .WithScopedLifetime()
);


// --------------GESTION DES EXCEPTIONS

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();


// ----------------CONTROLLERS 

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter(JsonNamingPolicy.CamelCase)
        );

        options.JsonSerializerOptions.ReferenceHandler =
            ReferenceHandler.IgnoreCycles;
    });


//-------------DOCUMENTATION API

builder.Services.AddOpenApi();


// -------------MAPPING MAPSTER

var mapsterConfig = TypeAdapterConfig.GlobalSettings;

mapsterConfig.Scan(typeof(Program).Assembly);

builder.Services.AddSingleton(mapsterConfig);
builder.Services.AddMapster();


// --------------CONFIGURATION CORS

var allowOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>()
    ?? ["http://localhost:4200"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("erp_front", policy =>
    {
        policy.WithOrigins(allowOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});



var app = builder.Build();


// ----------------MIDDLEWARES

app.UseExceptionHandler();

app.UseCors("erp_front");

app.UseAuthentication();

app.UseMiddleware<TenantMiddleware>();

app.UseAuthorization();


if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}



app.MapControllers();

await RoleSeeder.InitialiserAsync(app.Services);
await SuperAdminSeeder.InitialiserAsync(app.Services);

app.Run();

public partial class Program
{
}
