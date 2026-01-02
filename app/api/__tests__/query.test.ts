import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '../query/route'
import { NextRequest } from 'next/server'

// Mock dependencies
vi.mock('@/lib/agent/query-parser', () => ({
  parseQuery: vi.fn(),
}))

vi.mock('@/lib/agent/sql-generator', () => ({
  executeQuery: vi.fn(),
  aggregateData: vi.fn(),
  getStatistics: vi.fn(),
}))

vi.mock('@/lib/agent/mistral-llm', () => ({
  initMistralLLM: vi.fn(),
  getMistralLLM: vi.fn(() => ({
    generate: vi.fn(),
  })),
}))

vi.mock('@/lib/agent/synergy-analysis', () => ({
  isSynergyQuery: vi.fn(() => false),
  analyzeSynergies: vi.fn(),
  generateSynergyPrompt: vi.fn(),
}))

describe('POST /api/query', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key'
    process.env.MISTRAL_API_KEY = 'test-mistral-key'
  })

  it('should return 400 for invalid query', async () => {
    const request = new NextRequest('http://localhost/api/query', {
      method: 'POST',
      body: JSON.stringify({ query: '' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toBe('Invalid query')
  })

  it('should return 500 if Supabase env vars missing', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL

    const request = new NextRequest('http://localhost/api/query', {
      method: 'POST',
      body: JSON.stringify({ query: 'Test query' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.success).toBe(false)
    expect(data.error).toContain('Supabase configuration missing')
  })

  it('should return 500 if Mistral API key missing', async () => {
    delete process.env.MISTRAL_API_KEY

    const request = new NextRequest('http://localhost/api/query', {
      method: 'POST',
      body: JSON.stringify({ query: 'Test query' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.success).toBe(false)
    expect(data.error).toContain('Mistral API key')
  })

  it('should process a valid query', async () => {
    const { parseQuery } = await import('@/lib/agent/query-parser')
    const { executeQuery } = await import('@/lib/agent/sql-generator')
    const { getStatistics } = await import('@/lib/agent/sql-generator')
    const { getMistralLLM } = await import('@/lib/agent/mistral-llm')

    vi.mocked(parseQuery).mockResolvedValue({
      intent: 'analysis',
      filters: {},
      outputFormat: 'text',
      language: 'fr',
    } as any)

    vi.mocked(executeQuery).mockResolvedValue({
      data: [],
      count: 0,
      totalCount: 0,
      filtersApplied: {},
    } as any)

    vi.mocked(getStatistics).mockReturnValue({
      total: 0,
      totalCount: 0,
      byClient: {},
      byPOL: {},
      byPOD: {},
      byTrade: {},
      totalTEU: 0,
      totalUnits: 0,
      totalWeight: 0,
      dateRange: null,
      kpis: {
        clientConcentrationIndex: 0,
        avgTEUPerBooking: 0,
        spotVsLongTermMix: { spot: 0, longTerm: 0 },
        commodityMix: { standard: 0, reefer: 0, hazardous: 0, oog: 0 },
      },
    } as any)

    const mockLLM = getMistralLLM()
    vi.mocked(mockLLM.generate).mockResolvedValue('Test response')

    const request = new NextRequest('http://localhost/api/query', {
      method: 'POST',
      body: JSON.stringify({ query: 'Test query' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data).toBeDefined()
    expect(data.data.text).toBe('Test response')
  })
})

