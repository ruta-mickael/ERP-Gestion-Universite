
using Scalar.AspNetCore;
using erp_univ_back.Shared.Data;
using Microsoft.EntityFrameworkCore;
using Mapster;
using System.Text.Json;
using System.Text.Json.Serialization;
using erp_univ_back.Shared.Middlewares;
using FluentValidation;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<ErpUnivDbContext>((opt) =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddHttpContextAccessor();

builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services.Scan(scan => scan
    .FromAssemblyOf<Program>()
    .AddClasses(classes => classes.Where(c =>
        c.Name.EndsWith("Service") ||
        c.Name.EndsWith("Repository") ||
        c.Name.EndsWith("Generator")))
    .AsImplementedInterfaces()
    .WithScopedLifetime());

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

builder.Services.AddControllers().AddJsonOptions(opt =>
{
    opt.JsonSerializerOptions.Converters.Add(
        new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));

    opt.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
});

builder.Services.AddOpenApi();

var mapsterConfig = TypeAdapterConfig.GlobalSettings;
mapsterConfig.Scan(typeof(Program).Assembly);

builder.Services.AddSingleton(mapsterConfig);
builder.Services.AddMapster();

var allowOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? ["http://localhost:4200"];

builder.Services.AddCors(opt =>
    opt.AddPolicy("erp_front", policy =>
    {
        policy.WithOrigins(allowOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod();
    }));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseExceptionHandler();
app.UseCors("erp_front");
app.UseAuthorization();
app.UseMiddleware<TenantMiddleware>();

app.MapControllers();

app.Run();

public partial class Program
{
}
