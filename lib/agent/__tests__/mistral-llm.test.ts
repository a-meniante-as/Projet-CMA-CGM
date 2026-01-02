import { describe, it, expect, vi, beforeEach } from 'vitest'
import { initMistralLLM, getMistralLLM, MistralLLMClient } from '../mistral-llm'

// Mock fetch globally
global.fetch = vi.fn()

describe('mistral-llm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    initMistralLLM('test-api-key')
  })

  describe('initMistralLLM', () => {
    it('should initialize the client', () => {
      expect(() => getMistralLLM()).not.toThrow()
    })
  })

  describe('MistralLLMClient', () => {
    it('should throw error if not initialized', () => {
      // Reset the singleton
      vi.resetModules()
      const { getMistralLLM: getLLM } = require('../mistral-llm')
      
      expect(() => getLLM()).toThrow('Mistral LLM client not initialized')
    })

    it('should generate text response', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: 'Test response',
          },
        }],
      }

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response)

      const client = getMistralLLM()
      const result = await client.generate({
        model: 'mistral-large-latest',
        prompt: 'Test prompt',
      })

      expect(result).toBe('Test response')
      expect(fetch).toHaveBeenCalledWith(
        'https://api.mistral.ai/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test-api-key',
          }),
        })
      )
    })

    it('should handle API errors', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 401,
        text: async () => 'Unauthorized',
      } as Response)

      const client = getMistralLLM()
      
      await expect(
        client.generate({
          model: 'mistral-large-latest',
          prompt: 'Test',
        })
      ).rejects.toThrow('Mistral API error')
    })

    it('should parse JSON from markdown code blocks', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: '```json\n{"key": "value"}\n```',
          },
        }],
      }

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response)

      const client = getMistralLLM()
      const result = await client.generateJSON({
        model: 'mistral-large-latest',
        prompt: 'Return JSON',
      })

      expect(result).toEqual({ key: 'value' })
    })

    it('should handle JSON without code blocks', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: '{"key": "value"}',
          },
        }],
      }

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response)

      const client = getMistralLLM()
      const result = await client.generateJSON({
        model: 'mistral-large-latest',
        prompt: 'Return JSON',
      })

      expect(result).toEqual({ key: 'value' })
    })

    it('should adjust top_p when temperature is 0', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: 'Response',
          },
        }],
      }

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response)

      const client = getMistralLLM()
      await client.generate({
        model: 'mistral-large-latest',
        prompt: 'Test',
        temperature: 0,
      })

      const callArgs = vi.mocked(fetch).mock.calls[0]
      const body = JSON.parse(callArgs[1]?.body as string)
      
      expect(body.top_p).toBe(1) // Should be 1 when temperature is 0
    })
  })
})

