# 🎬 SoFly (SF)

**SoFly** est une maquette de plateforme de streaming (inspirée des grands services de VOD) réalisée en **HTML, CSS et JavaScript natif**, sans framework ni serveur.
Elle présente un catalogue de films, un parcours d'inscription / connexion complet et un espace personnel avec une liste « à voir ».

> ⚠️ Projet pédagogique : aucun film n'est diffusé, aucun paiement n'est effectué et les forfaits sont fictifs.

🔗 **Démo en ligne :** https://jorivas021.github.io/SoFly/

<!-- Ajoutez ici 2-3 captures d'écran : ![Accueil](docs/accueil.png) -->

---

## ✨ Fonctionnalités

**Accueil**
- Hero avec champ e-mail de démarrage rapide (l'adresse est préremplie dans l'inscription).
- Carrousels **Tendances actuelles** et **Prochainement** alimentés par l'API [TMDB](https://www.themoviedb.org/), avec **catalogue de secours** hors-ligne (titres fictifs) si l'API est indisponible.
- Boutons flèches pour faire défiler, et **« Tout voir »** pour déplier les films en grille.
- Aperçu des 3 forfaits (Essentiel, Standard, Ultra) qui préselectionnent le forfait dans l'inscription.
- Le pied de page indique si le catalogue est « en temps réel » ou « de démonstration ».

**Inscription**
- Validation en temps réel de chaque champ : nom (majuscules automatiques), prénom(s), e-mail strict, date de naissance (13 ans minimum), mot de passe avec jauge de robustesse, confirmation, forfait, CGU.
- Mot de passe : 8 caractères min., 1 majuscule, 1 minuscule, 1 chiffre, 1 caractère spécial, sans espace.
- Détection des e-mails déjà utilisés.

**Connexion**
- Messages d'erreur génériques (ne révèlent pas si l'adresse existe).
- **« Se souvenir de moi »** : session persistante ; sinon la session se termine à la fermeture de l'onglet.
- Page « Mot de passe oublié » (simulée).

**Mon espace**
- Informations du compte et forfait actuel (prix, qualité, nombre d'écrans).
- **Ma liste à voir** : ajout depuis l'accueil (bouton « + Ma liste »), retrait depuis l'espace personnel.
- Déconnexion.

**Pages d'information :** Conditions d'utilisation, Politique de confidentialité, Aide (FAQ).

---

## 🧱 Technologies

| Domaine | Détail |
|---|---|
| Structure | HTML5 sémantique |
| Style | CSS3 (variables, grid, flexbox, responsive) |
| Logique | JavaScript ES6+ (modules non requis) |
| Données | API TMDB v3 + `localStorage` / `sessionStorage` |
| Sécurité (démo) | Web Crypto API : SHA-256 + sel pour les mots de passe |
| Hébergement | GitHub Pages |

---

## 📁 Structure du projet

```
SoFly/
├── index.html                    # Page d'accueil
├── assets/
│   └── logo-sf.svg
├── css/
│   ├── variables.css             # Couleurs, rayons, police
│   ├── global.css                # Header, footer, boutons, accessibilité
│   ├── accueil.css               # Hero, carrousels, forfaits
│   ├── auth.css                  # Inscription / connexion
│   ├── compte.css                # Mon espace
│   └── legal.css                 # CGU, confidentialité, aide
├── js/
│   ├── auth-storage.js           # Comptes, session, hachage, forfaits (PLANS)
│   ├── api-catalogue.js          # TMDB + catalogue de secours + « Ma liste »
│   ├── inscription.js            # Validation et création de compte
│   ├── connexion.js              # Authentification
│   ├── compte.js                 # Espace personnel
│   └── mot-de-passe-oublie.js    # Formulaire simulé
└── pages/
    ├── inscription.html
    ├── connexion.html
    ├── compte.html
    ├── mot-de-passe-oublie.html
    ├── cgu.html
    ├── confidentialite.html
    └── aide.html
```

---

## 🚀 Lancer le projet en local

Aucune installation n'est nécessaire. Pour que le hachage des mots de passe (Web Crypto) fonctionne, ouvrez le site via **localhost** ou **HTTPS** plutôt qu'en double-cliquant sur le fichier :

```bash
git clone https://github.com/jorivas021/SoFly.git
cd SoFly

# au choix
python3 -m http.server 8000     # puis http://localhost:8000
# ou l'extension « Live Server » de VS Code
```

### Configurer l'API TMDB

1. Créez un compte gratuit sur [themoviedb.org](https://www.themoviedb.org/) puis générez une clé **API v3** dans *Paramètres → API*.
2. Renseignez-la dans `js/api-catalogue.js` :
   ```js
   const TMDB_API_KEY = 'VOTRE_CLE_V3';
   ```
3. Sans clé valide (ou hors-ligne), le site bascule automatiquement sur le catalogue de démonstration.

> La clé v3 est visible côté navigateur : c'est normal pour ce type de projet, mais n'utilisez jamais une clé payante ou privée dans du JavaScript public.

---

## 🔐 À propos de l'authentification

L'authentification est **simulée côté navigateur** pour illustrer le parcours utilisateur :

- les comptes sont stockés dans le `localStorage` de l'appareil (ils ne sont pas partagés entre navigateurs) ;
- les mots de passe ne sont **pas** stockés en clair : un hash SHA-256 salé est enregistré, et les anciens comptes sont migrés à la première connexion ;
- la session ne conserve que l'identifiant de l'utilisateur ;
- l'interface est construite sans `innerHTML` avec des données externes (protection contre l'injection HTML).

**Limites :** sans serveur, n'importe qui ayant accès au navigateur peut lire ou modifier ces données. Une application réelle nécessite un backend (hachage `bcrypt`/`argon2`, sessions ou JWT, HTTPS, limitation des tentatives).

---

## ♿ Accessibilité et responsive

- Navigation complète au clavier (cartes de films, boutons, focus visible).
- Libellés `aria-label` sur les boutons-icônes, messages d'erreur annoncés (`aria-live`), groupe de forfaits relié à son libellé.
- Respect de `prefers-reduced-motion`.
- Mise en page adaptée aux mobiles (menu toujours accessible, pas de défilement horizontal).

---

## 🌐 Déploiement (GitHub Pages)

1. Dépôt GitHub → **Settings → Pages**.
2. Source : branche `main`, dossier `/ (root)`.
3. Le site est publié sur `https://<utilisateur>.github.io/SoFly/`.

---

## 🛣️ Pistes d'amélioration

- Page de détail d'un film (synopsis, bande-annonce via TMDB).
- Recherche et filtres par genre.
- Changement de forfait depuis « Mon espace ».
- Vrai backend (Node.js / base de données) pour l'authentification.
- Tests automatisés (Playwright) et audit Lighthouse dans une CI.

---

## 📜 Crédits

- Données et affiches : [TMDB](https://www.themoviedb.org/) — *ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB.*
- Visuels du catalogue de démonstration : [Unsplash](https://unsplash.com/)
- Police : [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Google Fonts)

## 👤 Auteur

**José** — [@jorivas021](https://github.com/jorivas021)
