import { describe, it, expect, vi, beforeEach } from 'vitest'
import { parseQuery, SHIPPING_ENTITIES, SHIPPING_SYNONYMS } from '../query-parser'
import { getMistralLLM, initMistralLLM } from '../mistral-llm'

// Mock Mistral LLM
vi.mock('../mistral-llm', () => ({
  initMistralLLM: vi.fn(),
  getMistralLLM: vi.fn(() => ({
    generateJSON: vi.fn(),
  })),
}))

describe('query-parser', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    initMistralLLM('test-key')
  })

  describe('SHIPPING_ENTITIES', () => {
    it('should contain all expected entity types', () => {
      expect(SHIPPING_ENTITIES.clients).toContain('client')
      expect(SHIPPING_ENTITIES.ports).toContain('pol')
      expect(SHIPPING_ENTITIES.metrics).toContain('teu')
    })
  })

  describe('SHIPPING_SYNONYMS', () => {
    it('should map synonyms correctly', () => {
      expect(SHIPPING_SYNONYMS.teu).toContain('conteneurs')
      expect(SHIPPING_SYNONYMS.client).toContain('customer')
      expect(SHIPPING_SYNONYMS.pol).toContain('port of loading')
    })
  })

  describe('parseQuery', () => {
    it('should parse a simple volume query', async () => {
      const mockLLM = getMistralLLM()
      vi.mocked(mockLLM.generateJSON).mockResolvedValue({
        intent: 'analysis',
        filters: {
          dateRange: {
            start: '2020-01-01',
            end: '2020-06-30',
          },
        },
        outputFormat: 'chart',
        language: 'fr',
        aggregation: {
          groupBy: 'client',
          metric: 'teu',
        },
      })

      const result = await parseQuery('Quel est le volume total par client ?')

      expect(result.intent).toBe('analysis')
      expect(result.filters.dateRange).toBeDefined()
      expect(result.aggregation?.groupBy).toBe('client')
    })

    it('should handle empty query', async () => {
      const mockLLM = getMistralLLM()
      vi.mocked(mockLLM.generateJSON).mockResolvedValue({
        intent: 'clarification',
        filters: {},
        outputFormat: 'text',
        language: 'fr',
      })

      const result = await parseQuery('')

      expect(result.intent).toBe('clarification')
    })

    it('should merge UI filters with parsed filters', async () => {
      const mockLLM = getMistralLLM()
      vi.mocked(mockLLM.generateJSON).mockResolvedValue({
        intent: 'analysis',
        filters: {
          dateRange: {
            start: '2020-01-01',
            end: '2020-06-30',
          },
        },
        outputFormat: 'chart',
        language: 'fr',
      })

      const uiFilters = {
        clients: ['CLIENT1'],
        dateRange: {
          from: new Date('2020-02-01'),
          to: new Date('2020-05-31'),
        },
      }

      const result = await parseQuery('Volume total', [], uiFilters)

      expect(result.filters.client).toEqual(['CLIENT1'])
      expect(result.filters.dateRange?.start).toContain('2020-02-01')
    })

    it('should handle conversation history', async () => {
      const mockLLM = getMistralLLM()
      vi.mocked(mockLLM.generateJSON).mockResolvedValue({
        intent: 'analysis',
        filters: {
          client: ['CLIENT1'],
        },
        outputFormat: 'chart',
        language: 'fr',
      })

      const history = [
        { role: 'user' as const, content: 'Quel est le volume pour CLIENT1 ?' },
        { role: 'assistant' as const, content: 'Le volume est de 1000 TEU' },
      ]

      await parseQuery('Et pour ce client ?', history)

      expect(mockLLM.generateJSON).toHaveBeenCalledWith(
        expect.objectContaining({
          prompt: expect.stringContaining('CONVERSATION HISTORY'),
        })
      )
    })
  })
})

