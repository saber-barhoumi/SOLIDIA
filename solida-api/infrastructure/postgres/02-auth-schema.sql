DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'auth') THEN
        CREATE SCHEMA auth;
    END IF;
END $EF$;
CREATE TABLE IF NOT EXISTS auth.__ef_migrations (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___ef_migrations" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;


DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
        IF NOT EXISTS(SELECT 1 FROM pg_namespace WHERE nspname = 'auth') THEN
            CREATE SCHEMA auth;
        END IF;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE TABLE auth.roles (
        "Id" uuid NOT NULL,
        "Name" character varying(32) NOT NULL,
        "Description" character varying(256) NOT NULL,
        CONSTRAINT "PK_roles" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE TABLE auth.users (
        "Id" uuid NOT NULL,
        "Email" character varying(256) NOT NULL,
        "PasswordHash" character varying(512) NOT NULL,
        "FullName" character varying(200) NOT NULL,
        "PhoneNumber" character varying(32) NOT NULL,
        "PreferredLanguage" character varying(5) NOT NULL,
        "IsActive" boolean NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "LastLoginAt" timestamp with time zone,
        "FailedLoginCount" integer NOT NULL,
        "LockedUntil" timestamp with time zone,
        CONSTRAINT "PK_users" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE TABLE auth.refresh_tokens (
        "Id" uuid NOT NULL,
        "UserId" uuid NOT NULL,
        "Token" character varying(512) NOT NULL,
        "ExpiresAt" timestamp with time zone NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "RevokedAt" timestamp with time zone,
        "ReplacedByToken" character varying(512),
        "CreatedByIp" character varying(64),
        CONSTRAINT "PK_refresh_tokens" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_refresh_tokens_users_UserId" FOREIGN KEY ("UserId") REFERENCES auth.users ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE TABLE auth.user_roles (
        "UserId" uuid NOT NULL,
        "RoleId" uuid NOT NULL,
        "AssignedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_user_roles" PRIMARY KEY ("UserId", "RoleId"),
        CONSTRAINT "FK_user_roles_roles_RoleId" FOREIGN KEY ("RoleId") REFERENCES auth.roles ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_user_roles_users_UserId" FOREIGN KEY ("UserId") REFERENCES auth.users ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE UNIQUE INDEX "IX_refresh_tokens_Token" ON auth.refresh_tokens ("Token");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE INDEX "IX_refresh_tokens_UserId_RevokedAt" ON auth.refresh_tokens ("UserId", "RevokedAt");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE UNIQUE INDEX "IX_roles_Name" ON auth.roles ("Name");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE INDEX "IX_user_roles_RoleId" ON auth.user_roles ("RoleId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE INDEX "IX_users_CreatedAt" ON auth.users ("CreatedAt");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE UNIQUE INDEX "IX_users_Email" ON auth.users ("Email");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    CREATE INDEX "IX_users_IsActive" ON auth.users ("IsActive");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM auth.__ef_migrations WHERE "MigrationId" = '20260812160513_InitialAuthSchema') THEN
    INSERT INTO auth.__ef_migrations ("MigrationId", "ProductVersion")
    VALUES ('20260812160513_InitialAuthSchema', '8.0.11');
    END IF;
END $EF$;
COMMIT;

