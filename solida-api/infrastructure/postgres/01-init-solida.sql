-- Provisionnement PostgreSQL pour SOLIDA.
-- À exécuter une fois, connecté en superutilisateur (postgres).
--
--   psql -U postgres -h localhost -d postgres -v mdp=motdepasse -f 01-init-solida.sql
--
-- Idempotent : relancer le script ne casse rien.
--
-- Note d'implémentation : la création du rôle passe par \gexec et non
-- par un bloc DO $$ ... $$. psql n'interpole PAS ses variables à
-- l'intérieur d'une chaîne délimitée par des dollars — :'mdp' y serait
-- transmis littéralement au serveur, qui le rejetterait.

\set ON_ERROR_STOP on

-- Rôle applicatif, volontairement sans privilège d'administration :
-- l'API n'a besoin que de lire et écrire ses propres tables.
SELECT format(
  'CREATE ROLE solida LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE',
  :'mdp')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'solida')
\gexec

-- Aligne le mot de passe si le rôle préexistait.
SELECT format('ALTER ROLE solida PASSWORD %L', :'mdp')
\gexec

SELECT 'CREATE DATABASE solida OWNER solida ENCODING ''UTF8'''
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'solida')
\gexec

\connect solida

-- Un schéma par microservice. EF Core y crée ses tables, mais le
-- schéma doit exister au préalable et appartenir au rôle applicatif.
CREATE SCHEMA IF NOT EXISTS auth AUTHORIZATION solida;

-- Schémas des services à venir, déclarés dès maintenant pour figer le
-- découpage : aucun service ne lit la base d'un autre.
CREATE SCHEMA IF NOT EXISTS clients       AUTHORIZATION solida;
CREATE SCHEMA IF NOT EXISTS insurance     AUTHORIZATION solida;
CREATE SCHEMA IF NOT EXISTS claims        AUTHORIZATION solida;
CREATE SCHEMA IF NOT EXISTS documents     AUTHORIZATION solida;
CREATE SCHEMA IF NOT EXISTS notifications AUTHORIZATION solida;

-- L'historique des migrations d'EF Core tente d'écrire dans public.
GRANT ALL ON SCHEMA public TO solida;

\echo ''
\echo 'Base « solida » prête — schémas : auth, clients, insurance, claims, documents, notifications.'
