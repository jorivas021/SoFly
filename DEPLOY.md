# Déployer SoFly en ligne (100 % navigateur, sans `psql` local)

Ce guide permet de mettre **SoFly v2.3** en ligne gratuitement sans installer PostgreSQL ni Docker sur ton ordinateur.

## 1. Base de données PostgreSQL (Supabase)
1. Crée un compte gratuit sur https://supabase.com/ et clique sur **New project**.
2. Ouvre **SQL Editor** dans le menu de gauche.
3. *(Optionnel)* Colle le contenu de `backend/schema.sql` et clique sur **Run** si tu veux aussi créer les tables relationnelles prêtes pour la suite.
   *(Astuce : dès que le backend reçoit `DATABASE_URL`, il crée automatiquement sa table de persistance `sofly_state` tout seul au premier démarrage.)*
4. Va dans **Connect / Project Settings → Database** et copie l'**URI de connexion PostgreSQL** (`DATABASE_URL`).

## 2. Backend Node.js (Render)
1. Pousse ton dossier `sofly-fullstack` sur GitHub (le `.gitignore` exclut déjà `.env` et `node_modules`).
2. Sur https://render.com/, clique sur **New → Web Service** (ou **Blueprint** pour détecter `render.yaml`).
3. Configure :
   - **Root Directory** : `backend`
   - **Build Command** : `npm install`
   - **Start Command** : `node src/server.js`
4. Renseigne les variables d'environnement :
   - `TMDB_API_KEY` : ta clé TMDB (v3 ou token Bearer v4)
   - `DATABASE_URL` : l'URI copiée depuis Supabase
   - `FRONTEND_ORIGIN` : l'URL de ton site Vercel (ex. `https://sofly.vercel.app`)
   - `SESSION_SECRET` : une longue chaîne aléatoire
5. Vérifie `https://TON-BACKEND.onrender.com/api/health` : tu dois voir `"dbMode": "postgres"` et `"tmdbConfigured": true`.

## 3. Frontend React (Vercel)
1. Dans `frontend/vercel.json`, remplace `https://REMPLACE-PAR-TON-BACKEND.onrender.com` par l'URL réelle de ton backend Render.
2. Sur https://vercel.com/, importe le même dépôt GitHub avec **Root Directory** = `frontend`.
3. Déploie : grâce à la réécriture `/api/*`, les cookies de session et le catalogue **TMDB Live** fonctionnent automatiquement sur le même domaine.
