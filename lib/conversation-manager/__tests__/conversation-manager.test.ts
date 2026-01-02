import { describe, it, expect, vi, beforeEach } from 'vitest'
import { supabase } from '@/lib/supabase'
import {
  loadConversations,
  loadConversation,
  saveConversation,
  deleteConversation,
  generateTitle,
  exportToJSON,
  exportToCSV,
} from '../../conversation-manager'
import type { Conversation } from '../../conversation-manager'

// Mock Supabase
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}))

describe('conversation-manager', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('loadConversations', () => {
    it('should load all conversations', async () => {
      const mockConversations = [
        {
          id: 'conv1',
          title: 'Test Conversation',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
        },
      ]

      const mockMessages = [
        {
          id: 'msg1',
          conversation_id: 'conv1',
          role: 'user',
          content: 'Hello',
          timestamp: '2024-01-01T00:00:00Z',
          validation: null,
          statistics: null,
          charts: null,
          created_at: '2024-01-01T00:00:00Z',
        },
      ]

      const mockFrom = vi.fn()
        .mockReturnValueOnce({
          select: vi.fn().mockReturnValue({
            order: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue({
                data: mockConversations,
                error: null,
              }),
            }),
          }),
        })
        .mockReturnValueOnce({
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({
                data: mockMessages,
                error: null,
              }),
            }),
          }),
        })

      vi.mocked(supabase.from).mockReturnValue(mockFrom as any)

      const result = await loadConversations()

      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('conv1')
      expect(result[0].messages).toHaveLength(1)
    })

    it('should return empty array on error', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          order: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Error' },
            }),
          }),
        }),
      })

      vi.mocked(supabase.from).mockReturnValue(mockFrom as any)

      const result = await loadConversations()

      expect(result).toEqual([])
    })
  })

  describe('generateTitle', () => {
    it('should generate title from first message', () => {
      const title = generateTitle('What is the total volume?')
      expect(title).toBe('What is the total volume?')
    })

    it('should truncate long messages', () => {
      const longMessage = 'a'.repeat(100)
      const title = generateTitle(longMessage)
      expect(title.length).toBeLessThanOrEqual(53) // 50 + '...'
      expect(title).toContain('...')
    })
  })

  describe('exportToJSON', () => {
    it('should export conversation to JSON', () => {
      const conversation: Conversation = {
        id: 'conv1',
        title: 'Test',
        messages: [
          {
            id: 'msg1',
            role: 'user',
            content: 'Hello',
            timestamp: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const json = exportToJSON(conversation)
      const parsed = JSON.parse(json)

      expect(parsed.id).toBe('conv1')
      expect(parsed.messages).toHaveLength(1)
    })
  })

  describe('exportToCSV', () => {
    it('should export conversation to CSV', () => {
      const conversation: Conversation = {
        id: 'conv1',
        title: 'Test',
        messages: [
          {
            id: 'msg1',
            role: 'user',
            content: 'Hello',
            timestamp: new Date(),
            validation: {
              valid: true,
              confidence: 0.9,
              errors: [],
              warnings: [],
            },
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const csv = exportToCSV(conversation)
      const lines = csv.split('\n')

      expect(lines[0]).toContain('Role')
      expect(lines[0]).toContain('Content')
      expect(lines[1]).toContain('user')
      expect(lines[1]).toContain('Hello')
    })
  })
})

