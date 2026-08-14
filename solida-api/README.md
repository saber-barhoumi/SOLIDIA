# SOLIDA — Back-end

Microservices .NET 8 de la plateforme d'assurance SOLIDA, sur PostgreSQL.

## État d'avancement

Le cahier des charges prévoit sept microservices. **Un seul est
développé** — il est complet et fonctionnel, les autres n'existent pas
encore.

| Service         | État        | Rôle |
| --------------- | ----------- | ---- |
| `Auth`          | ✅ **livré** | Comptes, rôles, JWT, sessions |
| `ApiGateway`    | ⬜ à faire   | Point d'entrée unique du SPA |
| `Clients`       | ⬜ à faire   | Clients et véhicules |
| `Insurance`     | ⬜ à faire   | Contrats, tarifs, paiements, attestations |
| `Claims`        | ⬜ à faire   | Sinistres, constats, expertises |
| `Documents`     | ⬜ à faire   | Stockage des fichiers |
| `Notifications` | ⬜ à faire   | E-mails et SMS |
| `AI.API`        | ⬜ à faire   | Vision (dégâts) et LLM (constat) |

`Auth` a été traité en premier parce que c'est lui qui conditionne
l'accès au back office, et parce qu'il sert de **patron** aux six
autres : même découpage en quatre couches, même style de repository,
même traitement des erreurs.

## Arborescence

```
solida-api/
├── SOLIDA.sln
├── docker-compose.yml
├── .env.example
├── shared/
│   ├── Shared.Common/      Result, Error, Roles, Policies
│   └── Shared.Contracts/   DTOs d'échange inter-services
└── microservices/
    └── Auth/
        ├── Auth.Domain/           Entités et règles métier — zéro dépendance
        ├── Auth.Application/      Cas d'usage et interfaces
        ├── Auth.Infrastructure/   EF Core, Npgsql, JWT, hachage
        ├── Auth.API/              Contrôleurs, politiques, Swagger
        └── Dockerfile
```

Le sens des dépendances ne s'inverse jamais :

```
API ──► Infrastructure ──► Application ──► Domain
                                  │
                                  └──► Shared.Contracts / Shared.Common
```

`Auth.Domain` ne référence qu'un projet, `Shared.Common`. Les
interfaces des repositories sont déclarées dans **Application**, pas
dans Infrastructure : c'est cette inversion qui permet de tester les
cas d'usage sans base de données.

## Démarrer

### Avec Docker (recommandé)

```bash
cp .env.example .env    # puis renseigner les secrets
docker compose up --build
```

PostgreSQL sur `5432`, l'API sur `5000`, Swagger sur
`http://localhost:5000/swagger`.

### Sans Docker — PostgreSQL déjà installé

Un script fait les trois étapes (rôle, base, chaîne de connexion) :

```powershell
.\scripts\setup-db.ps1
```

Il demande deux mots de passe :

1. celui à **donner** au rôle applicatif `solida` — vous le choisissez ;
2. celui du superutilisateur `postgres`, réclamé par `psql` lui-même.

Le second ne transite ni par le script ni par une variable
d'environnement : `psql` le lit directement au clavier. La chaîne de
connexion est ensuite rangée dans les **user-secrets** .NET, hors du
dépôt.

Puis :

```bash
cd microservices/Auth/Auth.API
dotnet run
```

### Ou à la main

```bash
psql -U postgres -h localhost -d postgres -v mdp=votre-mot-de-passe \
     -f infrastructure/postgres/01-init-solida.sql

cd microservices/Auth/Auth.API
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:AuthDatabase" \
  "Host=localhost;Port=5432;Database=solida;Username=solida;Password=votre-mot-de-passe;SearchPath=auth"
dotnet run
```

Les migrations s'appliquent au démarrage. Si la base est injoignable,
l'API démarre quand même et journalise l'échec plutôt que de refuser de
se lancer.

## Comptes de démonstration

Créés au démarrage si `Auth:SeedTestUsers` vaut `true` **et** que
l'environnement est `Development`. Deux verrous plutôt qu'un : une
variable mal recopiée en production ne doit pas suffire à créer des
comptes aux identifiants publiés.

Mot de passe commun : celui de `Auth:TestUserPassword`
(`Solida#2026` dans `appsettings.Development.json`).

| Compte | Rôle(s) | Pour éprouver |
| ------ | ------- | ------------- |
| `admin@solida.tn` | Admin | Accès au back office (mot de passe : `Auth:SeedAdminPassword`) |
| `agent@solida.tn` | Agent | Rôle back office **sans** droit d'administration → doit recevoir `403` |
| `expert@solida.tn` | Expert | Validation des expertises |
| `superviseur@solida.tn` | Agent + Expert | Cumul de rôles |
| `amine.bensalah@exemple.tn` | Client | Parcours assuré |
| `ines.tounsi@exemple.tn` | Client | Parcours assuré |
| `karim.mejri@exemple.tn` | Client | Compte en **arabe** — vérifie le RTL |
| `sarra.hamdi@exemple.tn` | Client | Compte en **anglais** |
| `compte.suspendu@exemple.tn` | Client | Compte **désactivé** — la connexion doit être refusée |

Les deux derniers ne sont pas du remplissage : sans un compte
désactivé et un compte en arabe, ni le blocage de connexion ni le RTL
ne sont jamais éprouvés.

L'amorçage est idempotent — relancer l'API ne crée pas de doublons et
ne réinitialise pas un mot de passe déjà changé.

## Amorçage

Au premier démarrage, le service crée les quatre rôles (`Client`,
`Agent`, `Expert`, `Admin`), puis un administrateur **uniquement si la
table des comptes est vide**.

Sans `Auth:SeedAdminPassword`, aucun administrateur n'est créé et le
message est journalisé. C'est délibéré : un compte admin au mot de
passe par défaut est la première chose que cherche un scanner.

L'inscription publique ne délivre jamais que le rôle `Client`. Les
rôles du back office s'attribuent depuis l'administration.

## Sécurité

| Mécanisme | Choix | Pourquoi |
| --------- | ----- | -------- |
| Hachage | PBKDF2-HMAC-SHA256, 100 000 itérations | Implémentation d'ASP.NET Identity, format versionné : les paramètres pourront être renforcés sans invalider les mots de passe |
| Jeton d'accès | JWT, 15 min | Un JWT ne se révoque pas ; seule sa brièveté limite les dégâts |
| Rafraîchissement | Opaque, 14 j, en base | Révocable, contrairement au JWT |
| Rotation | Le jeton est consommé à chaque usage | Un jeton déjà consommé qui revient signale un vol : **toute la chaîne de sessions est alors coupée** |
| Verrouillage | 5 échecs → 15 min | Freine le bourrage d'identifiants |
| Énumération | Message identique pour « compte inconnu » et « mot de passe faux » | Sinon on peut lister les adresses inscrites |
| Dérive d'horloge | 30 s au lieu des 5 min par défaut | Cinq minutes prolongeraient d'autant un jeton censé être court |

Deux garde-fous côté administration : un admin ne peut ni retirer son
propre rôle `Admin`, ni désactiver son propre compte. Sans eux, le
dernier administrateur pourrait fermer le back office à tout le monde.

Désactiver un compte **révoque aussi ses sessions ouvertes** — sinon le
jeton d'accès en cours resterait valide jusqu'à sa péremption.

## Points d'entrée

| Méthode | Route | Accès |
| ------- | ----- | ----- |
| `POST` | `/api/auth/register` | public — rôle `Client` uniquement |
| `POST` | `/api/auth/login` | public |
| `POST` | `/api/auth/refresh` | public (jeton de rafraîchissement) |
| `POST` | `/api/auth/logout` | public |
| `GET`  | `/api/auth/me` | authentifié |
| `PUT`  | `/api/auth/me` | authentifié — profil |
| `PUT`  | `/api/auth/me/password` | authentifié — exige l'ancien |
| `GET`  | `/api/auth/me/sessions` | authentifié |
| `DELETE` | `/api/auth/me/sessions/{id}` | authentifié |
| `GET`  | `/api/admin/users` | **Admin** — paginé, filtrable |
| `GET`  | `/api/admin/users/{id}` | **Admin** |
| `POST` | `/api/admin/users` | **Admin** — création avec rôles |
| `PUT`  | `/api/admin/users/{id}` | **Admin** — état civil |
| `DELETE` | `/api/admin/users/{id}` | **Admin** |
| `PUT`  | `/api/admin/users/{id}/password` | **Admin** — sans l'ancien |
| `PUT`  | `/api/admin/users/{id}/roles` | **Admin** |
| `PUT`  | `/api/admin/users/{id}/active` | **Admin** |
| `GET`  | `/api/admin/users/stats` | **Admin** |
| `GET`  | `/api/admin/users/roles` | **Admin** |
| `GET`  | `/health` | public |

### Garde-fous du CRUD

| Situation | Réponse |
| --------- | ------- |
| Supprimer son propre compte | `403 auto_suppression` |
| Désactiver son propre compte | `403 auto_desactivation` |
| Retirer son propre rôle Admin | `403 auto_retrait_admin` |
| Supprimer le dernier Admin | `403 dernier_admin` |
| Créer un compte sans rôle | `400 roles_vides` |
| E-mail déjà attribué | `409 email_deja_utilise` |
| Changer son mot de passe sans l'ancien | `401` |

Les trois premiers existent parce que sans eux, le dernier
administrateur pourrait fermer le back office à tout le monde, sans
recours.

Une réinitialisation par un administrateur **lève le verrouillage** du
compte et **coupe ses sessions** : le mot de passe qui avait échoué
n'existe plus, et laisser les sessions ouvertes viderait l'opération de
son sens si elle fait suite à une compromission.

### Vérification de la politique AdminOnly

Mesuré sur `GET /api/admin/users/stats` :

| Jeton présenté | Réponse |
| -------------- | ------- |
| aucun | `401` |
| valide, rôle `Client` | `403` |
| valide, rôle `Expert` | `403` |
| valide, rôle `Admin` | passe l'autorisation |
| signé avec une autre clé | `401` |

## Ajouter un microservice

`Auth` sert de modèle. Pour `Clients` par exemple :

1. Quatre projets `Clients.Domain / .Application / .Infrastructure / .API`,
   références dans le même sens.
2. Un `ClientsDbContext` sur son **propre schéma** PostgreSQL. Un
   service ne lit jamais la base d'un autre : il référence par `Id` et
   appelle via le Gateway, ou écoute les événements RabbitMQ.
3. Les contrats d'échange dans `shared/Shared.Contracts/`.
4. Les politiques d'autorisation depuis `Shared.Common.Policies`.
