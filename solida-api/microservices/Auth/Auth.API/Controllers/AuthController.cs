using Auth.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Contracts.Auth;

namespace Auth.API.Controllers;

/// <summary>Inscription, connexion et gestion de session.</summary>
[Route("api/auth")]
public class AuthController : ApiControllerBase
{
    private readonly AuthService _auth;

    public AuthController(AuthService auth) => _auth = auth;

    /// <summary>Inscription publique. Ne délivre que le rôle Client.</summary>
    [HttpPost("register")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Register(
        [FromBody] RegisterRequest request, CancellationToken ct) =>
        FromResult(await _auth.RegisterAsync(request, ClientIp, ct));

    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> Login(
        [FromBody] LoginRequest request, CancellationToken ct) =>
        FromResult(await _auth.LoginAsync(request, ClientIp, ct));

    /// <summary>
    /// Échange un jeton de rafraîchissement contre un nouveau couple.
    /// L'ancien est consommé au passage (rotation).
    /// </summary>
    [HttpPost("refresh")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Refresh(
        [FromBody] RefreshRequest request, CancellationToken ct) =>
        FromResult(await _auth.RefreshAsync(request.RefreshToken, ClientIp, ct));

    [HttpPost("logout")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Logout(
        [FromBody] RefreshRequest request, CancellationToken ct) =>
        FromResult(await _auth.LogoutAsync(request.RefreshToken, ct));

    /// <summary>Profil du porteur du jeton, rôles compris.</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Me(CancellationToken ct) =>
        FromResult(await _auth.GetCurrentAsync(CurrentUserId, ct));

    /// <summary>
    /// Mise à jour de son propre profil. L'e-mail n'y figure pas : il
    /// sert d'identifiant de connexion et se change via l'administration.
    /// </summary>
    [HttpPut("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] UpdateProfileRequest request, CancellationToken ct) =>
        FromResult(await _auth.UpdateProfileAsync(CurrentUserId, request, ct));

    /// <summary>
    /// Changement de son mot de passe. Exige l'ancien, et coupe toutes
    /// les autres sessions.
    /// </summary>
    [HttpPut("me/password")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> ChangePassword(
        [FromBody] ChangePasswordRequest request, CancellationToken ct) =>
        FromResult(await _auth.ChangePasswordAsync(CurrentUserId, request, ct));

    /// <summary>
    /// Sessions ouvertes du compte.
    ///
    /// Le jeton de rafraîchissement courant se transmet par en-tête et
    /// non en paramètre d'URL : les chaînes de requête finissent dans
    /// les journaux des serveurs et des proxys.
    /// </summary>
    [HttpGet("me/sessions")]
    [Authorize]
    [ProducesResponseType(typeof(IReadOnlyList<SessionDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Sessions(
        [FromHeader(Name = "X-Refresh-Token")] string? currentRefreshToken,
        CancellationToken ct) =>
        FromResult(await _auth.GetSessionsAsync(CurrentUserId, currentRefreshToken, ct));

    /// <summary>Ferme une session du compte.</summary>
    [HttpDelete("me/sessions/{sessionId:guid}")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RevokeSession(Guid sessionId, CancellationToken ct) =>
        FromResult(await _auth.RevokeSessionAsync(CurrentUserId, sessionId, ct));
}
