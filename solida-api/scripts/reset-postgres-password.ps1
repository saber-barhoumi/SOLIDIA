<#
.SYNOPSIS
  Réinitialise le mot de passe du superutilisateur PostgreSQL « postgres ».

.DESCRIPTION
  À utiliser uniquement sur un poste de développement dont vous êtes
  propriétaire, quand le mot de passe a été perdu.

  Un mot de passe PostgreSQL n'est pas récupérable : le serveur n'en
  garde qu'un condensat SCRAM-SHA-256. La seule voie est donc de le
  remplacer, ce qui suppose de se connecter — d'où le passage temporaire
  en authentification « trust ».

  DURANT ENVIRON DIX SECONDES, TOUTE CONNEXION LOCALE À POSTGRESQL SERA
  ACCEPTÉE SANS MOT DE PASSE. Le script remet la configuration d'origine
  dans un bloc finally : elle est restaurée même si une étape échoue ou
  si vous interrompez par Ctrl+C. Une sauvegarde horodatée du
  pg_hba.conf est conservée à côté du fichier.

  À lancer dans un PowerShell ADMINISTRATEUR (modification d'un fichier
  sous Program Files et redémarrage d'un service Windows).

.EXAMPLE
  .\scripts\reset-postgres-password.ps1
  .\scripts\reset-postgres-password.ps1 -NouveauMotDePasse "autre-chose"
#>

[CmdletBinding()]
param(
    [string]$NouveauMotDePasse = "test1234",
    [string]$Service = "postgresql-x64-18",
    [string]$DossierDonnees = "C:\Program Files\PostgreSQL\18\data",
    [string]$PsqlPath = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
)

$ErrorActionPreference = "Stop"

function Etape($m) { Write-Host "`n$m" -ForegroundColor Cyan }
function Bon($m) { Write-Host "  $m" -ForegroundColor Green }
function Alerte($m) { Write-Host "  $m" -ForegroundColor Yellow }

# --- Contrôles préalables -------------------------------------------
$estAdmin = ([Security.Principal.WindowsPrincipal] `
    [Security.Principal.WindowsIdentity]::GetCurrent()
).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $estAdmin) {
    throw "Ce script doit tourner dans un PowerShell ADMINISTRATEUR.`n" +
          "Menu Démarrer > clic droit sur PowerShell > « Exécuter en tant qu'administrateur »."
}

$hba = Join-Path $DossierDonnees "pg_hba.conf"
foreach ($chemin in @($hba, $PsqlPath)) {
    if (-not (Test-Path $chemin)) { throw "Introuvable : $chemin" }
}
if (-not (Get-Service -Name $Service -ErrorAction SilentlyContinue)) {
    throw "Service Windows introuvable : $Service"
}

Write-Host "`n=====================================================" -ForegroundColor Yellow
Write-Host " Réinitialisation du mot de passe « postgres »" -ForegroundColor Yellow
Write-Host " Authentification locale ouverte ~10 s, puis rétablie." -ForegroundColor Yellow
Write-Host "=====================================================" -ForegroundColor Yellow

$reponse = Read-Host "`nContinuer ? (oui/non)"
if ($reponse -notin @("oui", "o", "yes", "y")) {
    Write-Host "Abandon — rien n'a été modifié." -ForegroundColor Gray
    return
}

# --- Sauvegarde ------------------------------------------------------
$sauvegarde = "$hba.avant-reset-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
Copy-Item $hba $sauvegarde
Bon "Sauvegarde : $sauvegarde"

$contenuOrigine = Get-Content $hba -Raw
$restaure = $false

try {
    # --- Passage en trust --------------------------------------------
    Etape "[1/4] Ouverture temporaire de l'authentification locale"

    # Uniquement sur les lignes host/local, et sans toucher aux
    # commentaires : une substitution globale abîmerait la documentation
    # embarquée dans le fichier.
    $modifie = ($contenuOrigine -split "`r?`n" | ForEach-Object {
        if ($_ -match '^\s*(host|local)\s' -and $_ -notmatch '^\s*#') {
            $_ -replace '\b(scram-sha-256|md5|password)\b', 'trust'
        } else { $_ }
    }) -join "`r`n"

    Set-Content -Path $hba -Value $modifie -Encoding ASCII
    Bon "pg_hba.conf basculé en trust"

    Etape "[2/4] Redémarrage de PostgreSQL"
    Restart-Service -Name $Service -Force
    Start-Sleep -Seconds 3
    Bon "Service redémarré"

    # --- Changement du mot de passe -----------------------------------
    Etape "[3/4] Attribution du nouveau mot de passe"

    # Le littéral est échappé pour le cas où le mot de passe contient
    # une apostrophe.
    $echappe = $NouveauMotDePasse.Replace("'", "''")
    & $PsqlPath -U postgres -h localhost -d postgres `
        -c "ALTER USER postgres WITH PASSWORD '$echappe';"

    if ($LASTEXITCODE -ne 0) { throw "psql a échoué (code $LASTEXITCODE)." }
    Bon "Mot de passe remplacé"
}
finally {
    # --- Remise en état, quoi qu'il arrive ----------------------------
    Etape "[4/4] Rétablissement de l'authentification"

    Set-Content -Path $hba -Value $contenuOrigine -Encoding ASCII -NoNewline
    Restart-Service -Name $Service -Force
    Start-Sleep -Seconds 3

    $verif = Get-Content $hba -Raw
    if ($verif -eq $contenuOrigine) {
        $restaure = $true
        Bon "pg_hba.conf rétabli à l'identique"
    } else {
        Alerte "ÉCHEC DU RÉTABLISSEMENT — restaurez manuellement :"
        Alerte "  Copy-Item '$sauvegarde' '$hba' -Force"
        Alerte "  Restart-Service $Service -Force"
    }

    # Confirmation par le comportement réel, pas seulement par le
    # contenu du fichier : une connexion sans mot de passe doit échouer.
    if ($restaure) {
        $env:PGCONNECT_TIMEOUT = "5"
        & $PsqlPath -U postgres -h localhost -w -c "SELECT 1;" *> $null
        if ($LASTEXITCODE -ne 0) {
            Bon "Vérifié : une connexion sans mot de passe est de nouveau refusée."
        } else {
            Alerte "ATTENTION : la connexion sans mot de passe fonctionne encore."
            Alerte "Vérifiez $hba avant de continuer."
        }
    }
}

Write-Host "`nTerminé." -ForegroundColor Green
Write-Host "  Utilisateur : postgres"
Write-Host "  Mot de passe : $NouveauMotDePasse"
Write-Host "`nÉtape suivante — provisionner la base SOLIDA :" -ForegroundColor Cyan
Write-Host "  .\scripts\setup-db.ps1" -ForegroundColor Gray
