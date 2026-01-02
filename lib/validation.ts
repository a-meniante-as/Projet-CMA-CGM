/**
 * Validation des entrées avec Zod
 * Utilisé pour valider les requêtes API
 */

import { z } from 'zod'

// Schéma pour QueryRequest
export const QueryRequestSchema = z.object({
  query: z.string()
    .min(1, 'Query cannot be empty')
    .max(10 * 1024, 'Query too long (max 10KB)'),
  conversationHistory: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string(),
  })).optional(),
  filters: z.object({
    dateRange: z.object({
      from: z.date().optional(),
      to: z.date().optional(),
    }).optional(),
    clients: z.array(z.string()).optional(),
    ports: z.array(z.string()).optional(),
    trades: z.array(z.string()).optional(),
  }).optional(),
})

export type QueryRequestValidated = z.infer<typeof QueryRequestSchema>

// Schéma pour EventsRequest
export const EventsRequestSchema = z.object({
  filters: z.object({
    dateRange: z.object({
      from: z.union([z.date(), z.string()]).optional(),
      to: z.union([z.date(), z.string()]).optional(),
    }).optional(),
    network: z.string().optional(),
    countries: z.array(z.string()).optional(),
    eventTypes: z.array(z.string()).optional(),
    keywords: z.string().optional(),
  }).optional(),
  limit: z.number().int().min(1).max(500).optional(),
})

export type EventsRequestValidated = z.infer<typeof EventsRequestSchema>

// Helper pour valider et parser les dates
export function validateAndParseDates(data: any): any {
  if (data.filters?.dateRange) {
    const { from, to } = data.filters.dateRange
    return {
      ...data,
      filters: {
        ...data.filters,
        dateRange: {
          from: from ? (typeof from === 'string' ? new Date(from) : from) : undefined,
          to: to ? (typeof to === 'string' ? new Date(to) : to) : undefined,
        },
      },
    }
  }
  return data
}

