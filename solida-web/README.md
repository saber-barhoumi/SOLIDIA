# SOLIDA — Front Office

Vitrine et espace client de la plateforme d'assurance auto intelligente
SOLIDA (projet de fin d'études, marché tunisien).

Ce dépôt ne contient que le **front**. Il consomme l'API Gateway .NET du
dépôt back via `/api` (voir « Brancher le back » plus bas).

## Stack

| Couche      | Choix                                              |
| ----------- | -------------------------------------------------- |
| Build       | Vite 7 + TypeScript                                |
| UI          | React 19, Tailwind CSS 4                           |
| Animation   | GSAP 3 + ScrollTrigger, `@gsap/react`              |
| 3D          | Three.js via `@react-three/fiber`, `drei`, `postprocessing` |
| Routage     | React Router 7                                     |
| Icônes      | `lucide-react` + SVG maison                        |

## Démarrer

```bash
npm install
npm run dev
```

Le serveur écoute sur http://localhost:5173.

```bash
npm run build     # vérification de types puis build de production
npm run preview   # sert le build
npm run lint
```

## Arborescence

```
solida-web/
├── public/
│   ├── brand/            Logo et favicon
│   ├── icons/            Icônes d'interface
│   │   ├── garanties/    Formes pleines, extrudées en 3D à l'exécution
│   │   └── hero/         Véhicule et bouclier de la scène d'accueil
│   ├── illustrations/    Fonds décoratifs
│   └── images/           Photographies
└── src/
    ├── components/
    │   ├── mockups/      Maquettes d'écrans (remplacent les captures PNG)
    │   ├── three/        Scènes et objets 3D
    │   └── ui/           Briques réutilisables
    ├── data/             Tout le contenu éditorial du site
    ├── routes/           Pages
    ├── sections/         Blocs de la page d'accueil
    ├── styles/           Feuilles de style et jetons de design
    └── types/            Types partagés
```

### Où modifier quoi

| Ce que vous voulez changer      | Fichier                          |
| ------------------------------- | -------------------------------- |
| Textes, services, garanties     | `src/data/*.ts`                  |
| Couleurs, polices, espacements  | `src/styles/index.css` (bloc `@theme`) |
| Ordre des sections              | `src/routes/HomePage.tsx`        |
| Écrans de démonstration         | `src/components/mockups/`        |
| Scènes 3D                       | `src/components/three/`          |

Le contenu est séparé du rendu : ajouter une garantie ou un service se
fait en éditant un tableau dans `src/data/`, sans toucher aux composants.

## Design system

Défini en jetons Tailwind dans `src/styles/index.css`. Thème **clair**.

⚠️ Les noms viennent de la version sombre et se lisent à l'envers du
sens courant : **`ink-*` désigne les surfaces**, **`paper*` le texte**.

| Rôle              | Jeton            | Valeur    |
| ----------------- | ---------------- | --------- |
| Fond de page      | `ink-800`        | `#EEF0EE` |
| Cartes            | `ink-700`        | `#FFFFFF` |
| Champs, pastilles | `ink-600`        | `#E3E7E2` |
| Bordure           | `ink-500`        | `#CDD4D8` |
| Texte             | `paper`          | `#16202B` |
| Texte secondaire  | `paper-muted`    | `#4A5763` |
| Texte tertiaire   | `paper-faint`    | `#616C76` |
| Marque            | `brand-500`      | `#2F6EA8` |
| Accent / actions  | `clay-500`       | `#C1502E` |
| Validé, payé      | `sage-400`       | `#35604A` |
| En attente        | `amber-400`      | `#7E4F12` |

Le fond n'est pas un blanc pur mais un blanc cassé légèrement verdi :
un blanc pur fatigue sous une pleine page de texte, et les cartes
blanches n'auraient plus rien pour s'en détacher.

### Élévation

Un thème sombre crée la profondeur par les halos ; un thème clair n'a
que l'ombre. Sans elle, tout retombe à plat — c'est le principal écueil
d'une conversion sombre → clair faite au seul remplacement de couleurs.

| Jeton                 | Usage                              |
| --------------------- | ---------------------------------- |
| `shadow-card`         | repos des cartes et champs         |
| `shadow-card-hover`   | survol des cartes cliquables       |
| `shadow-float`        | éléments détachés du flux          |

Les ombres sont **teintées vers le bleu de marque**, pas noires : sur
un fond neutre chaud, une ombre noire pure vire au gris sale. Chaque
niveau superpose un contact net et une diffusion large.

`.card-lift` (soulèvement au survol) est réservé aux cartes réellement
cliquables. L'appliquer partout banalise le signal et laisse croire que
tout est interactif.

### Rythme des sections

Dix sections d'affilée sur le même fond se lisent comme un seul bloc.
Deux bandeaux pleine largeur découpent la page :

| Classe       | Surface  | Pour                                        |
| ------------ | -------- | ------------------------------------------- |
| `.band`      | blanche  | contenu **sans** cartes (colonnes, filets)  |
| `.band-tint` | bleutée  | contenu **avec** cartes blanches            |

Le choix n'est pas décoratif : des cartes blanches sur un bandeau blanc
ne se détachent de rien. `WhySolida` est donc passée en colonnes
séparées par des filets plutôt qu'en cartes.

### Typographie fluide

`--text-display` et `--text-title` interpolent en `clamp()` entre
mobile et grand écran, au lieu de paliers qui font sauter la mise en
page aux points de rupture. Les titres portent un `letter-spacing`
négatif : aux grandes tailles, l'interlettrage par défaut paraît lâche.

### Contraste

L'ensemble du texte tient le seuil **WCAG AA (4,5:1)**, vérifié par
mesure sur les 309 éléments textuels de la page d'accueil — pire cas
mesuré : 4,68:1.

Trois pièges rencontrés en passant du sombre au clair, à garder en
tête avant de retoucher une couleur :

1. **Un fond coloré soutenu doit porter son propre `text-white`.** La
   couleur de texte héritée est sombre : bulle de chat, pastille
   d'initiales, bouton terracotta.
2. **Les teintes sémantiques pâles ne survivent pas.** `sage` et
   `amber` ont dû être nettement assombries pour rester lisibles sur
   leur propre fond teinté (`bg-sage-400/12`).
3. **Attention aux `invert` résiduels.** Les icônes de la frise
   étaient inversées en blanc pour le fond sombre ; sur pastille
   blanche elles disparaissaient.

Deux règles à tenir :

1. **La terracotta est un signal, pas une décoration.** Elle marque les
   actions et ce qui demande attention. La diluer en fond de carte lui
   fait perdre son poids.
2. **Tout contenu produit par l'IA porte un badge explicite**
   (`<Badge tone="ai">`). Une évaluation de dégâts ou un constat
   pré-rempli ne doit jamais s'afficher comme un fait acquis.

Typographie : **Bricolage Grotesque** pour les titres, **Mona Sans** pour
le texte courant, **IBM Plex Sans Arabic** pour l'arabe.

## Notes techniques

### Toute la 3D vient de SVG — aucun fichier `.glb`

`ExtrudedSvg` charge un SVG, le convertit en `THREE.Shape` puis
l'extrude en volume. C'est ce qui fabrique aussi bien les icônes de
garanties que le véhicule et le bouclier de la page d'accueil.

Conséquence pratique : pour ajouter une garantie, il suffit de déposer
un SVG dans `public/icons/garanties/` et d'ajouter une entrée dans
`src/data/guarantees.ts` — aucun outil de modélisation, aucun binaire
à versionner.

Trois contraintes sur les SVG destinés à l'extrusion :

1. **Formes pleines uniquement.** Un `stroke` sans `fill` ne produit
   aucune géométrie ; le fichier se rendra vide, sans erreur.
2. **Les creux sont des trous**, déclarés en `fill-rule="evenodd"` dans
   le même tracé — pas des formes posées par-dessus. Deux surfaces
   coplanaires scintillent au rendu (z-fighting).
3. La couleur vient de l'attribut `fill` de chaque tracé.

Le gabarit d'origine embarquait une pièce d'habitation modélisée
(bureau, chaise, rideaux, radiateur) hors sujet pour un assureur auto.
Elle a été retirée avec ses `.glb` — un mégaoctet de moins.

### Maquettes plutôt que captures d'écran

Les écrans présentés dans la vitrine sont des composants React, pas des
PNG. Ils restent nets à toute résolution, suivent les jetons de couleur
et se corrigent en une ligne quand l'interface réelle évolue.

### Performances au défilement

Quatre mesures, par ordre d'impact :

**1. Aucune 3D sur mobile.** Les scènes ne sont pas masquées en CSS
mais retirées du rendu via `useIsDesktop`. La distinction compte :
`hidden md:block` laisse React monter le composant et
react-three-fiber créer son contexte WebGL — le téléphone paierait six
contextes qu'il n'affichera jamais.

| Largeur | Canvas montés |
| ------- | ------------- |
| 1280 px | 6             |
| 375 px  | 0             |

**2. Les scènes hors écran sont gelées** (`useInViewport`) : elles
passent en `frameloop="demand"` et cessent de calculer des images.

⚠️ Ne pas remplacer `"demand"` par `"never"`. `"never"` signifie « je
pilote le rendu à la main via `advance()` » et empêche jusqu'au rendu
initial : le canvas reste vide et garde sa taille par défaut de
300 × 150. `"demand"` rend une image puis se tait.

Le hook démarre à `true` et n'éteint la scène qu'une fois
l'observateur en marche. Un défaut à `false` transformerait toute
défaillance de l'`IntersectionObserver` en page vide.

**3. Le bandeau des partenaires anime `transform`**, pas `left` —
sinon le navigateur recalcule la mise en page à chaque frame sur toute
la largeur.

**4. Les halos floutés sont statiques.** Animer l'opacité d'un élément
en `blur-3xl` force une re-rastérisation du flou à chaque frame.

Piste suivante si le budget desktop reste serré : ne monter les canvas
des garanties qu'à l'approche du viewport, plutôt que de les geler.

### Découpage du bundle

Three.js pèse plus lourd que tout le reste réuni. `vite.config.ts`
l'isole dans son propre chunk pour qu'il reste en cache navigateur
entre deux déploiements où seul le code applicatif change :

| Chunk       | Gzip    |
| ----------- | ------- |
| `three`     | 231 ko  |
| `r3f`       | 136 ko  |
| `animation` | 28 ko   |
| `react`     | 17 ko   |
| app         | 46 ko   |

## Brancher le back

En développement, Vite proxifie `/api` vers l'API .NET :

```bash
cp .env.example .env
# VITE_GATEWAY_URL=http://localhost:5000
```

Le back se trouve dans `../solida-api` (voir son README pour le
démarrage et la création de la base).

## Authentification

| Route | Écran | Accès |
| ----- | ----- | ----- |
| `/connexion` | Connexion | public |
| `/inscription` | Création de compte | public |
| `/espace-client/*` | Espace assuré — 10 écrans | authentifié |
| `/admin` | Back office | **rôle Admin** |
| `/acces-refuse` | Authentifié sans le rôle requis | — |
| `*` | 404 explicite | — |

### Espace client

Organisé selon les trois seules raisons qui poussent quelqu'un à se
connecter à un site d'assurance : **un accident**, **une échéance**, ou
**un papier à récupérer**. L'accueil ouvre donc sur « ce qui demande
votre attention », pas sur des statistiques.

| Écran | Branché ? |
| ----- | --------- |
| Accueil · Contrats · Attestation · Sinistres · Documents · Paiements | données de démonstration (`Insurance`, `Claims`, `Documents` à venir) |
| Profil · Sécurité | **oui**, service `Auth` |
| Notifications | maquette (`Notifications` à venir) |
| Aide & contact | statique |

Chaque écran non branché porte un `<DemoNotice>` visible nommant le
microservice manquant. Les données vivent dans `src/data/demo/` —
quand un service arrive, on remplace l'import par un appel API et on
retire le bandeau.

Trois partis pris de conception propres à l'assurance :

1. **L'attestation met en avant le téléchargement autant que
   l'affichage.** Un contrôle routier n'attend pas la 4G ; une
   attestation qui exige du réseau échoue au moment précis où elle sert.
2. **La frise des sinistres nomme qui doit agir** à chaque étape non
   franchie. Le premier grief des assurés est de ne pas savoir où en
   est leur dossier.
3. **Tout résultat produit par l'IA porte son badge** et reste marqué
   « proposé » tant qu'un expert ne l'a pas validé.

`AuthProvider` porte la session ; `useAuth()` y donne accès.

### Redirections

`landingFor(user)` centralise la destination après connexion :
`/admin` pour un Admin, `/espace-client` pour tous les autres.

Y envoyer un Agent ou un Expert serait une erreur — `/admin` exige le
rôle Admin, ils atterriraient sur « Accès refusé ».

Une page demandée sans session redirige vers `/connexion` en mémorisant
la destination dans `state.from`, et l'utilisateur y est ramené après
authentification plutôt que déposé sur l'accueil.

### Les rôles ne sont jamais lus depuis le jeton

Le profil et les rôles proviennent de `GET /api/auth/me`, jamais du
contenu du JWT. Un JWT est lisible **et modifiable** dans le
navigateur : s'en servir pour décider de l'accès reviendrait à laisser
l'utilisateur s'attribuer ses propres droits.

⚠️ `<RequireRole>` **ne protège rien**. Il masque une interface. La
véritable autorisation est côté .NET, sur
`[Authorize(Policy = Policies.AdminOnly)]`. Ne jamais y placer une
donnée sensible en comptant sur la garde de route.

### Rotation des jetons

`apiClient` rejoue automatiquement une requête après un `401`, une
seule fois, en rafraîchissant le jeton.

Le rafraîchissement est **partagé entre les appels concurrents** : sans
cela, trois requêtes échouant en même temps déclencheraient trois
rotations, et le backend — qui traite un jeton rejoué comme un vol —
révoquerait toute la session.

## Back office

Les modules sont décrits dans `src/data/adminModules.ts`, avec le
microservice qui porte leurs données et leur état d'avancement.

| Module | État |
| ------ | ---- |
| Tableau de bord | branché (statistiques Auth) |
| Utilisateurs & rôles | branché |
| Clients, Contrats, Sinistres, Validation IA, Experts, Paiements, Configuration | en attente de leur microservice |

Les modules non branchés affichent ce qu'ils feront et ce qu'il reste à
construire — **aucune donnée simulée**. Afficher de faux contrats
donnerait l'illusion d'un back office terminé, et la question « d'où
viennent ces chiffres ? » n'aurait pas de bonne réponse en soutenance.

## Internationalisation

Les jetons `--font-arabic` et la règle `[dir="rtl"]` sont posés, et la
classe utilitaire `.flip-rtl` permet de mettre en miroir les icônes
directionnelles. L'extraction des chaînes vers `i18next` (FR/AR/EN)
reste à faire : elles sont pour l'instant écrites en dur dans
`src/data/`, ce qui est précisément le bon endroit pour les remplacer
par des clés de traduction.

## Avertissement

Site de démonstration. SOLIDA n'est pas une compagnie d'assurance
agréée ; aucun contrat, attestation ou rapport présenté ici n'a de
valeur légale. Les noms de moyens de paiement (D17, Flouci, Visa…) sont
rendus en typographie et non avec les logos officiels, afin de ne pas
reproduire de marques déposées sans autorisation.
