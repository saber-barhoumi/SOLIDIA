using System.Text;
using Auth.Application.Services;
using Auth.Infrastructure;
using Auth.Infrastructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Shared.Common;

var builder = WebApplication.CreateBuilder(args);

// ---------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------
builder.Services
    .AddOptions<AuthOptions>()
    .Bind(builder.Configuration.GetSection(AuthOptions.SectionName))
    .Validate(o => !string.IsNullOrWhiteSpace(o.JwtSecret) && o.JwtSecret.Length >= 32,
        "Auth:JwtSecret doit être renseigné et faire au moins 32 caractères.")
    .ValidateOnStart();

var authOptions = builder.Configuration
    .GetSection(AuthOptions.SectionName)
    .Get<AuthOptions>() ?? new AuthOptions();

builder.Services.AddAuthInfrastructure(builder.Configuration);

// ---------------------------------------------------------------
// Authentification et autorisation
// ---------------------------------------------------------------
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = authOptions.Issuer,
            ValidAudience = authOptions.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(authOptions.JwtSecret)),
            // Par défaut .NET tolère 5 minutes de dérive, ce qui prolonge
            // d'autant la vie d'un jeton censé être court.
            ClockSkew = TimeSpan.FromSeconds(30),
        };
    });

builder.Services.AddAuthorizationBuilder()
    .AddPolicy(Policies.AdminOnly, p => p.RequireRole(Roles.Admin))
    .AddPolicy(Policies.BackOffice, p => p.RequireRole(Roles.BackOffice.ToArray()));

// ---------------------------------------------------------------
// CORS — le SPA React appelle l'API depuis une autre origine
// ---------------------------------------------------------------
const string PolitiqueSpa = "spa";
var originesAutorisees = builder.Configuration
    .GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173" };

builder.Services.AddCors(options =>
    options.AddPolicy(PolitiqueSpa, policy => policy
        .WithOrigins(originesAutorisees)
        .AllowAnyHeader()
        .AllowAnyMethod()));

// ---------------------------------------------------------------
// MVC et documentation
// ---------------------------------------------------------------
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "SOLIDA — Service Auth",
        Version = "v1",
        Description = "Comptes, rôles et sessions de la plateforme d'assurance SOLIDA.",
    });

    // Sans cela, Swagger UI ne propose pas de coller un jeton et toutes
    // les routes protégées répondent 401 depuis la documentation.
    var schema = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Coller le jeton d'accès, sans le préfixe « Bearer ».",
        Reference = new OpenApiReference
        {
            Type = ReferenceType.SecurityScheme,
            Id = JwtBearerDefaults.AuthenticationScheme,
        },
    };

    options.AddSecurityDefinition(JwtBearerDefaults.AuthenticationScheme, schema);
    options.AddSecurityRequirement(new OpenApiSecurityRequirement { [schema] = Array.Empty<string>() });
});

builder.Services.AddHealthChecks();

var app = builder.Build();

// ---------------------------------------------------------------
// Amorçage : migrations, rôles, administrateur initial
// ---------------------------------------------------------------
await using (var scope = app.Services.CreateAsyncScope())
{
    var seeder = scope.ServiceProvider.GetRequiredService<AuthDbSeeder>();
    var log = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("Amorcage");

    try
    {
        await seeder.SeedAsync();

        // Comptes de démonstration : jamais hors développement, quelle
        // que soit la configuration.
        if (app.Environment.IsDevelopment())
        {
            await scope.ServiceProvider.GetRequiredService<DevDataSeeder>().SeedAsync();
        }
    }
    catch (Exception ex)
    {
        // On journalise sans arrêter : en développement, PostgreSQL
        // n'est pas toujours joignable au premier démarrage.
        log.LogError(ex, "Amorçage de la base impossible. L'API démarre sans base initialisée.");
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(o => o.SwaggerEndpoint("/swagger/v1/swagger.json", "SOLIDA — Auth v1"));
}

app.UseCors(PolitiqueSpa);
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");

app.Run();
