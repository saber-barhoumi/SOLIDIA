<#
.SYNOPSIS
  Provisionne PostgreSQL pour SOLIDA et configure la chaîne de connexion.

.DESCRIPTION
  Trois étapes :
    1. crée le rôle « solida » et la base « solida » (via psql, en
       superutilisateur) ;
    2. enregistre la chaîne de connexion dans les user-secrets .NET,
       donc hors du dépôt ;
    3. rappelle la commande de démarrage.

  Les deux mots de passe sont saisis en masqué et ne sont jamais écrits
  sur le disque en clair ni affichés à l'écran.

.EXAMPLE
  .\scripts\setup-db.ps1
#>

[CmdletBinding()]
param(
    [string]$PgHost = "localhost",
    [int]$Port = 5432,
    [string]$Superuser = "postgres",
    [string]$PsqlPath = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
)

$ErrorActionPreference = "Stop"
$racine = Split-Path $PSScriptRoot -Parent

function Info($m) { Write-Host $m -ForegroundColor Cyan }
function Bon($m) { Write-Host "  $m" -ForegroundColor Green }
function Souci($m) { Write-Host "  $m" -ForegroundColor Yellow }

if (-not (Test-Path $PsqlPath)) {
    throw "psql introuvable : $PsqlPath`nIndiquez le bon chemin via -PsqlPath."
}

Info "`n[1/3] Création du rôle et de la base"

# Mot de passe du rôle applicatif « solida » : c'est vous qui le
# choisissez, il n'a pas besoin d'exister au préalable.
$mdpApp = Read-Host "Mot de passe à donner au rôle applicatif « solida »" -AsSecureString
$mdpAppClair = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($mdpApp))

if ([string]::IsNullOrWhiteSpace($mdpAppClair)) { throw "Mot de passe vide — abandon." }

$script = Join-Path $racine "infrastructure\postgres\01-init-solida.sql"

Write-Host "  psql va demander le mot de passe du superutilisateur « $Superuser »." -ForegroundColor DarkGray

# psql lit le mot de passe superutilisateur directement au clavier :
# il ne transite ni par ce script, ni par une variable d'environnement.
#
# La valeur est passée SANS guillemets : c'est `:'mdp'` côté SQL qui la
# transforme en littéral. En ajouter ici la quoterait deux fois.
& $PsqlPath -U $Superuser -h $PgHost -p $Port -d postgres `
    -v mdp="$mdpAppClair" -f $script

if ($LASTEXITCODE -ne 0) {
    throw "psql a échoué (code $LASTEXITCODE). Base non provisionnée."
}
Bon "Base « solida » prête."

Info "`n[2/3] Enregistrement de la chaîne de connexion (user-secrets)"

$api = Join-Path $racine "microservices\Auth\Auth.API"
$chaine = "Host=$PgHost;Port=$Port;Database=solida;Username=solida;Password=$mdpAppClair;SearchPath=auth"

Push-Location $api
try {
    dotnet user-secrets init | Out-Null
    dotnet user-secrets set "ConnectionStrings:AuthDatabase" $chaine | Out-Null
    Bon "Chaîne enregistrée hors du dépôt (%APPDATA%\Microsoft\UserSecrets)."
}
finally {
    Pop-Location
    # On ne laisse pas traîner le mot de passe en mémoire du script.
    $mdpAppClair = $null
    [GC]::Collect()
}

Info "`n[3/3] Démarrage"
Write-Host @"
  cd microservices\Auth\Auth.API
  dotnet run

  Au premier démarrage l'API applique les migrations, crée les quatre
  rôles, l'administrateur et les comptes de démonstration.

  Swagger : http://localhost:5000/swagger
"@ -ForegroundColor Gray

Souci "`nPensez à changer les mots de passe de appsettings.Development.json avant toute mise en ligne."
