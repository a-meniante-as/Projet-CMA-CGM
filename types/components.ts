/**
 * Types pour les composants React
 */

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  validation?: {
    valid: boolean
    confidence: number
    errors: string[]
    warnings: string[]
  }
  statistics?: any
  charts?: any[]
  rawData?: any[]
  proactiveInsights?: any
  filtersApplied?: any
  period?: { start: string; end: string }
  rowsAnalyzed?: number
  powerUserMeta?: {
    sql?: string
    queryTime?: number
    tokensUsed?: number
    parsedQuery?: any
  }
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

export interface ChatAreaProps {
  onMenuClick?: () => void
}

