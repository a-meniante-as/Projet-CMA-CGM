/**
 * Types pour le système d'agent IA
 */

export interface ParsedQuery {
  intent: 'report' | 'table' | 'graph' | 'search' | 'export' | 'analysis' | 'clarification' | 'synergy'
  filters: {
    dateRange?: {
      start: string // ISO date
      end: string
    }
    client?: string | string[] // partner_code ou partner_name
    pol?: string | string[] // Port of Loading
    pod?: string | string[] // Port of Discharge
    trade?: string // Trade route
    status?: string[] // job_status filters (exclude Cancelled by default)
    commodity?: string[]
    flags?: {
      haz?: boolean
      reef?: boolean
      oog?: boolean
    }
  }
  outputFormat: 'text' | 'table' | 'chart' | 'json'
  language: 'en' | 'fr' | 'mixed'
  aggregation?: {
    groupBy?: 'client' | 'pol' | 'pod' | 'trade' | 'date' | 'commodity' | 'status'
    metric?: 'teu' | 'units' | 'weight' | 'count'
    level?: 'booking' | 'detail' // Niveau d'agrégation (Booking ou dtl_sequence)
  }
  ambiguity?: {
    detected: boolean
    suggestions?: string[]
    clarificationNeeded?: string
  }
  context?: {
    references?: string[] // Références aux questions précédentes
    temporal?: 'relative' | 'absolute' | 'comparative'
  }
}

export interface QueryResult {
  data: any[]
  count: number
  totalCount?: number // Count total avant limite
  aggregations?: any
  filtersApplied?: {
    dateRange?: { start: string; end: string }
    status?: string[]
    clients?: string[]
    ports?: string[]
    trades?: string[]
  }
  period?: { start: string; end: string }
  rowsAnalyzed?: number
}

// Constantes pour les limites de requêtes
export const QUERY_LIMITS = {
  MAX_BOOKINGS: 1000,
  MAX_QUERY_LENGTH: 10 * 1024, // 10KB
  MAX_AUDIO_SIZE: 10 * 1024 * 1024, // 10MB
} as const

// Constantes pour les seuils métier
export const BUSINESS_THRESHOLDS = {
  HIGH_CLIENT_CONCENTRATION: 40, // %
  MEDIUM_CLIENT_CONCENTRATION: 20, // %
} as const

