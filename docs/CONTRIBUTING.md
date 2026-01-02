# Guide de Contribution

## Structure du Projet

```
code-main/
├── app/              # Next.js App Router
│   ├── api/         # Routes API
│   └── page.tsx     # Page principale
├── components/      # Composants React
│   ├── ui/         # Composants UI réutilisables (shadcn/ui)
│   └── ...         # Composants métier
├── lib/            # Logique métier
│   ├── agent/      # Système d'agent IA
│   └── ...         # Utilitaires
├── types/           # Types TypeScript centralisés
├── hooks/           # Hooks React personnalisés
├── contexts/        # Contextes React
└── scripts/         # Scripts utilitaires
```

## Standards de Code

### TypeScript

- Utiliser `strict: true` dans tsconfig.json
- Éviter `any` - utiliser des types explicites
- Centraliser les types dans `types/`
- Utiliser les constantes au lieu de magic numbers

### Formatage

- Utiliser Prettier (configuration à venir)
- Indentation : 2 espaces
- Lignes max : 120 caractères

### Nommage

- **Composants** : PascalCase (`ChatArea.tsx`)
- **Fichiers utilitaires** : camelCase (`conversation-manager.ts`)
- **Constantes** : UPPER_SNAKE_CASE (`JOB_STATUS`)
- **Types/Interfaces** : PascalCase (`ParsedQuery`)

## Tests

### Structure

Les tests sont dans `__tests__/` à côté des fichiers sources :

```
lib/agent/
├── query-parser.ts
└── __tests__/
    └── query-parser.test.ts
```

### Exécution

```bash
# Tous les tests
npm run test

# Mode watch
npm run test

# Couverture
npm run test:coverage

# UI interactive
npm run test:ui
```

### Écriture de Tests

```typescript
import { describe, it, expect } from 'vitest'
import { myFunction } from '../my-module'

describe('myFunction', () => {
  it('should do something', () => {
    expect(myFunction()).toBe(expected)
  })
})
```

## Logging

Utiliser le logger centralisé au lieu de `console.log` :

```typescript
import { logger } from '@/lib/logger'

logger.debug('Debug message', { data })
logger.info('Info message', { data })
logger.warn('Warning message', { data })
logger.error('Error message', error, { context })
```

## Git Workflow

1. Créer une branche depuis `main`
   ```bash
   git checkout -b feature/ma-feature
   ```

2. Faire des commits atomiques avec messages clairs
   ```bash
   git commit -m "feat: add rate limiting to API routes"
   ```

3. Pousser et créer une Pull Request

### Convention de commits

- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `refactor:` Refactoring
- `test:` Ajout/modification de tests
- `docs:` Documentation
- `chore:` Tâches de maintenance

## Ajout de Types

Les types doivent être centralisés dans `types/` :

1. Créer ou modifier le fichier approprié dans `types/`
2. Exporter depuis `types/index.ts`
3. Importer depuis `@/types` dans les fichiers

Exemple :

```typescript
// types/database.ts
export interface MyType {
  field: string
}

// types/index.ts
export * from './database'

// Usage
import type { MyType } from '@/types'
```

## Ajout de Routes API

1. Créer le fichier dans `app/api/[route]/route.ts`
2. Ajouter le rate limiting
3. Valider les entrées
4. Gérer les erreurs avec le logger
5. Documenter dans `docs/API.md`

## Performance

- Éviter les requêtes N+1 (utiliser `.in()` pour charger plusieurs entités)
- Utiliser les vues matérialisées quand possible
- Limiter les résultats avec `.limit()`
- Utiliser le logger au lieu de console.log en production

## Sécurité

- Toujours valider les entrées utilisateur
- Utiliser le rate limiting sur toutes les routes API
- Ne jamais exposer de secrets dans les logs
- Utiliser les types TypeScript pour la validation

## Questions ?

Ouvrir une issue sur GitHub ou contacter l'équipe de développement.

