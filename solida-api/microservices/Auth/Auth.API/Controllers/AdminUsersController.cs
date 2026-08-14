using Auth.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Common;
using Shared.Contracts.Auth;

namespace Auth.API.Controllers;

/// <summary>
/// Module « Utilisateurs &amp; rôles » du back office.
///
/// La politique est posée sur le contrôleur entier, pas action par
/// action : ajouter une méthode sans y penser la laisserait ouverte.
/// </summary>
[Route("api/admin/users")]
[Authorize(Policy = Policies.AdminOnly)]
public class AdminUsersController : ApiControllerBase
{
    private readonly UserAdminService _admin;

    public AdminUsersController(UserAdminService admin) => _admin = admin;

    /// <summary>Liste paginée, filtrable par texte, rôle et état.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<UserDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Search(
        [FromQuery] string? search,
        [FromQuery] string? role,
        [FromQuery] bool? isActive,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default) =>
        FromResult(await _admin.SearchAsync(search, role, isActive, page, pageSize, ct));

    /// <summary>Détail d'un compte.</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct) =>
        FromResult(await _admin.GetByIdAsync(id, ct));

    /// <summary>
    /// Création d'un compte par un administrateur, avec ses rôles —
    /// ce que l'inscription publique ne permet pas.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create(
        [FromBody] CreateUserRequest request, CancellationToken ct) =>
        FromResult(await _admin.CreateAsync(request, ct));

    /// <summary>Modification de l'état civil. Rôles et activation ont leurs propres routes.</summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update(
        Guid id, [FromBody] UpdateUserRequest request, CancellationToken ct) =>
        FromResult(await _admin.UpdateAsync(id, request, ct));

    /// <summary>
    /// Suppression définitive. Refusée sur son propre compte et sur le
    /// dernier administrateur.
    /// </summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct) =>
        FromResult(await _admin.DeleteAsync(id, CurrentUserId, ct));

    /// <summary>
    /// Réinitialise le mot de passe sans connaître l'ancien, lève le
    /// verrouillage et coupe les sessions ouvertes.
    /// </summary>
    [HttpPut("{id:guid}/password")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ResetPassword(
        Guid id, [FromBody] ResetPasswordRequest request, CancellationToken ct) =>
        FromResult(await _admin.ResetPasswordAsync(id, request.NewPassword, ct));

    /// <summary>Compteurs du tableau de bord, périmètre Auth uniquement.</summary>
    [HttpGet("stats")]
    [ProducesResponseType(typeof(AuthStatsDto), StatusCodes.Status200OK)]
    public async Task<IActionResult> Stats(CancellationToken ct) =>
        FromResult(await _admin.GetStatsAsync(ct));

    [HttpGet("roles")]
    [ProducesResponseType(typeof(IReadOnlyList<string>), StatusCodes.Status200OK)]
    public async Task<IActionResult> Roles(CancellationToken ct) =>
        FromResult(await _admin.GetRolesAsync(ct));

    /// <summary>
    /// Remplace les rôles d'un compte. Un administrateur ne peut pas se
    /// retirer le sien.
    /// </summary>
    [HttpPut("{id:guid}/roles")]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateRoles(
        Guid id, [FromBody] UpdateRolesRequest request, CancellationToken ct) =>
        FromResult(await _admin.UpdateRolesAsync(id, request.Roles, CurrentUserId, ct));

    /// <summary>
    /// Active ou désactive un compte. La désactivation révoque aussi les
    /// sessions ouvertes.
    /// </summary>
    [HttpPut("{id:guid}/active")]
    [ProducesResponseType(typeof(UserDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SetActive(
        Guid id, [FromBody] SetActiveRequest request, CancellationToken ct) =>
        FromResult(await _admin.SetActiveAsync(id, request.IsActive, CurrentUserId, ct));
}
