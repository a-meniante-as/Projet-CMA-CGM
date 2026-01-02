/**
 * Types pour les routes API
 */

// Types pour la route /api/query
export interface QueryRequest {
  query: string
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

export interface ProactiveInsights {
  anomalies: Array<{
    type: 'volume_drop' | 'volume_spike' | 'client_change' | 'route_change'
    severity: 'low' | 'medium' | 'high'
    description: string
    metric?: string
    value?: number
    expected?: number
    deviation?: number
  }>
  patterns: Array<{
    type: 'seasonality' | 'trend' | 'concentration'
    description: string
    confidence: number
  }>
  recommendations: Array<{
    type: 'diversification' | 'optimization' | 'alert'
    priority: 'low' | 'medium' | 'high'
    description: string
    action?: string
  }>
}

export interface QueryResponse {
  success: boolean
  data?: {
    text: string
    rawData: any[]
    statistics: any
    aggregations?: any
    charts?: any[]
    proactiveInsights?: ProactiveInsights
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

// Types pour la route /api/events
export interface EventsRequest {
  filters?: FilterState
  limit?: number
}

export interface EventsResponse {
  success: boolean
  data?: any[]
  error?: string
}

export interface FilterState {
  dateRange?: {
    from?: Date | string
    to?: Date | string
  }
  network?: string
  countries?: string[]
  eventTypes?: string[]
  keywords?: string
}

// Types pour la route /api/transcribe
export interface TranscribeRequest {
  audio: File
}

export interface TranscribeResponse {
  success: boolean
  text?: string
  error?: string
  fallback?: boolean
  suggestion?: string
  useBrowserSpeech?: boolean
}

