using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Shared.Common.Results;

namespace Auth.API.Controllers;

/// <summary>
/// Traduction des résultats métier en réponses HTTP.
///
/// C'est le seul endroit où le vocabulaire HTTP rencontre celui du
/// domaine : la couche Application ignore tout des codes de statut.
/// </summary>
[ApiController]
public abstract class ApiControllerBase : ControllerBase
{
    protected IActionResult FromResult(Result result) =>
        result.IsSuccess ? NoContent() : Problem(result.Error!);

    protected IActionResult FromResult<T>(Result<T> result) =>
        result.IsSuccess ? Ok(result.Value) : Problem(result.Error!);

    private IActionResult Problem(Error error)
    {
        var statut = error.Kind switch
        {
            ErrorKind.Validation => StatusCodes.Status400BadRequest,
            ErrorKind.Unauthorized => StatusCodes.Status401Unauthorized,
            ErrorKind.Forbidden => StatusCodes.Status403Forbidden,
            ErrorKind.NotFound => StatusCodes.Status404NotFound,
            ErrorKind.Conflict => StatusCodes.Status409Conflict,
            _ => StatusCodes.Status400BadRequest,
        };

        // `code` est stable et exploitable par le client pour traduire
        // ou router l'erreur ; `detail` reste destiné à l'affichage.
        return StatusCode(statut, new
        {
            code = error.Code,
            detail = error.Message,
            status = statut,
        });
    }

    /// <summary>Identifiant du compte porté par le jeton d'accès.</summary>
    protected Guid CurrentUserId
    {
        get
        {
            var brut = User.FindFirstValue(ClaimTypes.NameIdentifier)
                       ?? User.FindFirstValue("sub");

            return Guid.TryParse(brut, out var id)
                ? id
                : throw new InvalidOperationException("Jeton sans identifiant de compte exploitable.");
        }
    }

    /// <summary>
    /// Adresse d'origine, tracée sur les jetons de rafraîchissement pour
    /// permettre à l'utilisateur d'identifier ses sessions.
    /// </summary>
    protected string? ClientIp =>
        Request.Headers.TryGetValue("X-Forwarded-For", out var transmise) && transmise.Count > 0
            ? transmise.ToString().Split(',')[0].Trim()
            : HttpContext.Connection.RemoteIpAddress?.ToString();
}
