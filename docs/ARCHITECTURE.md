# Architecture du Projet

## Vue d'ensemble

CMA CGM Talk to Data est une application Next.js 16 qui permet d'interroger une base de données de shipping en langage naturel grâce à l'IA.

## Stack Technique

- **Framework** : Next.js 16 (App Router)
- **Langage** : TypeScript
- **UI** : React 19 + Tailwind CSS + shadcn/ui
- **Base de données** : Supabase (PostgreSQL)
- **IA** : Mistral AI (LLM)
- **Tests** : Vitest
- **Déploiement** : Vercel (Frontend) + Render (Backend)

## Architecture

```
┌─────────────────┐
│   Frontend      │
│   (Next.js)     │
└────────┬────────┘
         │
         │ HTTP API
         │
┌────────▼────────┐
│   API Routes    │
│  /api/query     │
│  /api/events    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│Supabase│ │Mistral│
│   DB   │ │  AI   │
└───────┘ └───────┘
```

## Flux de Données

### Requête Utilisateur

1. **Frontend** : L'utilisateur tape une question dans `ChatArea`
2. **API Route** : `/api/query` reçoit la requête
3. **Rate Limiting** : Vérification du nombre de requêtes
4. **Query Parser** : Analyse de la question avec Mistral AI
5. **SQL Generator** : Génération de la requête SQL optimisée
6. **Supabase** : Exécution de la requête
7. **LLM** : Génération de la réponse textuelle
8. **Frontend** : Affichage de la réponse avec graphiques

### Optimisations

- **Vues Matérialisées** : Pour les requêtes fréquentes (volumes par pays, par client)
- **Fonctions RPC PostgreSQL** : Pour les agrégations géographiques complexes
- **Cache en mémoire** : Pour le rate limiting (à remplacer par Redis en production)

## Structure des Modules

### `lib/agent/`

Système d'agent IA qui orchestre le parsing, la génération SQL et la réponse LLM.

- `query-parser.ts` : Parse les questions en langage naturel
- `sql-generator.ts` : Génère et exécute les requêtes SQL
- `mistral-llm.ts` : Client pour l'API Mistral
- `synergy-analysis.ts` : Analyse spécialisée pour les synergies Match Back

### `lib/`

Utilitaires et services partagés.

- `supabase.ts` : Client Supabase et types DB
- `conversation-manager.ts` : Gestion des conversations
- `rate-limit.ts` : Système de rate limiting
- `logger.ts` : Système de logging structuré

### `types/`

Types TypeScript centralisés.

- `database.ts` : Types pour le schéma DB
- `api.ts` : Types pour les routes API
- `components.ts` : Types pour les composants React
- `agent.ts` : Types pour le système d'agent

### `components/`

Composants React organisés par domaine.

- `ui/` : Composants UI réutilisables (shadcn/ui)
- `chat-area.tsx` : Zone de chat principale
- `chat-sidebar.tsx` : Sidebar avec historique
- `DynamicChart.tsx` : Graphiques dynamiques

## Base de Données

### Tables Principales

- `bookings` : Réservations de shipping (niveau 1)
- `dtl_sequences` : Détails des conteneurs (niveau 2, relation 1-N)
- `conversations` : Conversations utilisateur
- `messages` : Messages dans les conversations

### Vues Matérialisées

- `mv_pol_country_volumes` : Volumes par pays POL
- `mv_client_monthly_volumes` : Volumes mensuels par client

### Fonctions RPC

- `get_volume_by_geography_fast` : Agrégation géographique rapide
- `get_top_clients_by_geography_fast` : Top clients par géographie

## Sécurité

- **Rate Limiting** : Protection contre les abus
- **Validation** : Validation des entrées utilisateur
- **Variables d'environnement** : Secrets stockés dans `.env`
- **TypeScript** : Validation de types à la compilation

## Performance

- **Code Splitting** : Next.js automatique
- **SSR/SSG** : Rendu côté serveur quand approprié
- **Optimisations DB** : Vues matérialisées, RPC functions
- **Cache** : Rate limiting cache (à migrer vers Redis)

## Tests

- **Unitaires** : Tests des fonctions individuelles
- **Intégration** : Tests des routes API
- **Coverage** : Objectif > 80%

## Déploiement

- **Frontend** : Vercel (déploiement automatique depuis `main`)
- **Backend** : Routes API Next.js (serverless functions)
- **Base de données** : Supabase (PostgreSQL managé)

## Évolutions Futures

- Migration du cache vers Redis
- Ajout d'authentification Supabase Auth
- Monitoring avec Sentry
- Tests E2E avec Playwright
- Documentation Storybook pour les composants

