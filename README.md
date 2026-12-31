# SoFly — Prototype Full-Stack (v2.2 · TMDB Live + Légal)

Application de streaming modulaire fidèle à la maquette **SoFly**, avec architecture **Zero-Trust**, **catalogue TMDB en direct** (clé API cachée côté serveur), **disponibilité légale par pays** (`watch/providers` : gratuit/pub, abonnement, location, achat), **bandes-annonces officielles YouTube**, gestion des profils (`@pseudo`, photo de profil nettoyée), liste à voir, progression de lecture sauvegardée et **lecteur vidéo complet multi-sources** (VF / VOSTFR / VO, `.mp4` et HLS `.m3u8`).

> **100 % légal** : le catalogue démo inclut des films open source / Creative Commons (*Tears of Steel*, *Sintel*, *Big Buck Bunny*, *Elephants Dream*). Les titres TMDB affichent les bandes-annonces officielles et les plateformes légales où les regarder dans votre pays (`FR`, `CG`, `BE`, `CH`, `CA`, `US`).

## Démarrage rapide (en local)

### 1. Configurer `.env` (au choix à la racine ou dans `backend/`)
Le serveur charge automatiquement `backend/.env` puis `../.env` :
```bash
cp .env.example backend/.env
```
Renseignez votre clé `TMDB_API_KEY` (clé v3 ou token Bearer v4). Au démarrage, le terminal affiche `✅ Clé détectée dans .env` et la pastille **TMDB Live** passe au vert dans la barre de navigation.

### 2. Lancer le Backend
```bash
cd backend
npm install
npm run dev
```
API disponible sur `http://localhost:4000`.

### 3. Lancer le Frontend
```bash
cd frontend
npm install
npm run dev
```
Interface accessible sur `http://localhost:5173`.

## Comptes de démonstration
- **Utilisateur standard** : `@camille.d` (`camille.dupont@example.com`) — mot de passe : `SoFly@Demo2026!`
- **Administrateur (panneau sources vidéo)** : `@admin.sofly` (`admin@sofly.example`) — mot de passe : `SoFly@Admin2026!`

## Nouveautés v2.2
- **Catalogue TMDB automatique** : dès que `TMDB_API_KEY` est présente, `GET /api/catalog` charge automatiquement *Tendances*, *Mieux notés* et *Prochainement* (avec cache mémoire 10 min et repli gracieux en Mode Démo).
- **Où regarder légalement (`watch/providers`)** : sélecteur de pays (`FR`, `CG`, `BE`, `CH`, `CA`, `US`) dans la barre de navigation et dans la fiche film.
- **Recherche live** : `GET /api/search` combine TMDB `/search/multi` et le catalogue local.
- **Bouton « Surprends-moi »** : ouvre un film ou une série au hasard depuis tout le catalogue.

## Import automatique de films complets libres de droits
```bash
cd backend
# Classiques du domaine public
npm run import:archive -- --limit=20

# Films récents Creative Commons (2000+)
npm run import:archive -- --recent --limit=15
```

## PostgreSQL (optionnel / production)
```bash
docker compose up -d
```
Le schéma relationnel complet se trouve dans `backend/schema.sql`.
