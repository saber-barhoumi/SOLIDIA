namespace Shared.Common.Results;

/// <summary>
/// Résultat d'un cas d'usage.
///
/// La couche Application ne connaît pas HTTP : elle renvoie un Result,
/// et c'est le contrôleur qui traduit l'erreur en code de statut. Sans
/// cela, les règles métier finiraient par manipuler des 400 et des 404,
/// et deviendraient inutilisables ailleurs qu'à travers une API REST.
/// </summary>
public class Result
{
    protected Result(bool success, Error? error)
    {
        IsSuccess = success;
        Error = error;
    }

    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public Error? Error { get; }

    public static Result Success() => new(true, null);
    public static Result Failure(Error error) => new(false, error);

    public static Result<T> Success<T>(T value) => new(value, true, null);
    public static Result<T> Failure<T>(Error error) => new(default, false, error);
}

public sealed class Result<T> : Result
{
    internal Result(T? value, bool success, Error? error) : base(success, error) => _value = value;

    private readonly T? _value;

    public T Value => IsSuccess
        ? _value!
        : throw new InvalidOperationException("Lecture de Value sur un résultat en échec.");
}

public enum ErrorKind
{
    Validation,
    Conflict,
    NotFound,
    Unauthorized,
    Forbidden
}

/// <param name="Code">Identifiant stable, exploitable côté client pour traduire le message.</param>
public sealed record Error(ErrorKind Kind, string Code, string Message)
{
    public static Error Validation(string code, string message) => new(ErrorKind.Validation, code, message);
    public static Error Conflict(string code, string message) => new(ErrorKind.Conflict, code, message);
    public static Error NotFound(string code, string message) => new(ErrorKind.NotFound, code, message);
    public static Error Unauthorized(string code, string message) => new(ErrorKind.Unauthorized, code, message);
    public static Error Forbidden(string code, string message) => new(ErrorKind.Forbidden, code, message);
}
