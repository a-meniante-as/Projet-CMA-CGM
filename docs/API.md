# Documentation API

## Routes API disponibles

### POST `/api/query`

Route principale pour interroger l'agent IA avec des questions en langage naturel.

#### Requête

```typescript
{
  query: string // Question en langage naturel (max 10KB)
  conversationHistory?: Array<{
    role: 'user' | 'assistant'
    content: string
  }>
  filters?: {
    dateRange?: {
      from?: Date
      to?: Date
    }
    clients?: string[]
    ports?: string[]
    trades?: string[]
  }
}
```

#### Réponse

```typescript
{
  success: boolean
  data?: {
    text: string // Réponse textuelle générée par le LLM
    rawData: any[] // Données brutes de la base de données
    statistics: {
      total: number
      totalTEU: number
      byClient: Record<string, { count: number; teu: number }>
      byPOL: Record<string, number>
      byPOD: Record<string, number>
      byTrade: Record<string, number>
      kpis: {
        clientConcentrationIndex: number
        avgTEUPerBooking: number
        spotVsLongTermMix: { spot: number; longTerm: number }
        commodityMix: { standard: number; reefer: number; hazardous: number; oog: number }
      }
    }
    aggregations?: any[]
    charts?: Array<{
      type: 'bar' | 'pie' | 'line'
      title: string
      data: any[]
    }>
    proactiveInsights?: {
      anomalies: Array<{...}>
      patterns: Array<{...}>
      recommendations: Array<{...}>
    }
    filtersApplied?: any
    period?: { start: string; end: string }
    rowsAnalyzed?: number
    validation: {
      valid: boolean
      confidence: number
      errors: string[]
      warnings: string[]
    }
  }
  error?: string
}
```

#### Rate Limiting

- **Limite** : 10 requêtes par minute par IP
- **Headers de réponse** :
  - `X-RateLimit-Limit` : Limite totale
  - `X-RateLimit-Remaining` : Requêtes restantes
  - `X-RateLimit-Reset` : Date de réinitialisation
  - `Retry-After` : Secondes à attendre si limite dépassée

#### Exemples

```bash
# Question simple
curl -X POST http://localhost:3000/api/query \
  -H "Content-Type: application/json" \
  -d '{"query": "Quel est le volume total de TEU par client ?"}'

# Question avec filtres
curl -X POST http://localhost:3000/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Volume depuis la Chine",
    "filters": {
      "dateRange": {
        "from": "2020-01-01",
        "to": "2020-06-30"
      }
    }
  }'
```

---

### POST `/api/transcribe`

Route pour la transcription audio en texte.

#### Requête

FormData avec :
- `audio`: File (max 10MB)

#### Réponse

```typescript
{
  success: boolean
  text?: string
  error?: string
  fallback?: boolean
  suggestion?: string
  useBrowserSpeech?: boolean
}
```

#### Rate Limiting

- **Limite** : 20 requêtes par minute par IP

---

### POST `/api/events`

Route pour récupérer les événements avec filtres.

#### Requête

```typescript
{
  filters?: {
    dateRange?: { from?: Date; to?: Date }
    network?: string
    countries?: string[]
    eventTypes?: string[]
    keywords?: string
  }
  limit?: number // Max 500
}
```

#### Réponse

```typescript
{
  success: boolean
  data?: any[]
  error?: string
}
```

#### Rate Limiting

- **Limite** : 30 requêtes par minute par IP

---

## Codes d'erreur

- `400` : Requête invalide (query vide, taille dépassée, etc.)
- `429` : Rate limit dépassé
- `500` : Erreur serveur

## Authentification

Actuellement, les routes API sont publiques. L'authentification sera ajoutée dans une future version.

