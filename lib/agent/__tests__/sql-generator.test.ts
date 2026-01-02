import { describe, it, expect, vi, beforeEach } from 'vitest'
import { aggregateData, getStatistics } from '../sql-generator'
import type { ParsedQuery } from '../query-parser'

describe('sql-generator', () => {
  describe('aggregateData', () => {
    it('should aggregate by client at detail level', async () => {
      const mockData = [
        {
          job_reference: 'JOB1',
          partner_code: 'CLIENT1',
          partner_name: 'Client One',
          job_status: 70,
          dtl_sequences: [
            { teus_booked: 2, nb_units: 2, net_weight_booked: 1000 },
            { teus_booked: 1, nb_units: 1, net_weight_booked: 500 },
          ],
        },
        {
          job_reference: 'JOB2',
          partner_code: 'CLIENT1',
          partner_name: 'Client One',
          job_status: 70,
          dtl_sequences: [
            { teus_booked: 3, nb_units: 3, net_weight_booked: 1500 },
          ],
        },
        {
          job_reference: 'JOB3',
          partner_code: 'CLIENT2',
          partner_name: 'Client Two',
          job_status: 70,
          dtl_sequences: [
            { teus_booked: 1, nb_units: 1, net_weight_booked: 500 },
          ],
        },
      ]

      const aggregation: ParsedQuery['aggregation'] = {
        groupBy: 'client',
        metric: 'teu',
        level: 'detail',
      }

      const result = await aggregateData(mockData, aggregation)

      expect(result).toBeDefined()
      expect(Array.isArray(result)).toBe(true)
      expect(result!.length).toBeGreaterThan(0)

      const client1Result = result!.find((r: any) => r.key === 'CLIENT1')
      expect(client1Result).toBeDefined()
      expect(client1Result!.teu).toBe(6) // 2 + 1 + 3
      expect(client1Result!.bookingCount).toBe(2) // 2 unique bookings
    })

    it('should skip cancelled bookings', async () => {
      const mockData = [
        {
          job_reference: 'JOB1',
          partner_code: 'CLIENT1',
          job_status: 9, // Cancelled
          dtl_sequences: [
            { teus_booked: 2 },
          ],
        },
        {
          job_reference: 'JOB2',
          partner_code: 'CLIENT1',
          job_status: 70, // Active
          dtl_sequences: [
            { teus_booked: 3 },
          ],
        },
      ]

      const aggregation: ParsedQuery['aggregation'] = {
        groupBy: 'client',
        metric: 'teu',
        level: 'detail',
      }

      const result = await aggregateData(mockData, aggregation)

      const client1Result = result!.find((r: any) => r.key === 'CLIENT1')
      expect(client1Result!.teu).toBe(3) // Only active booking counted
    })

    it('should return null if no aggregation specified', async () => {
      const result = await aggregateData([], undefined)
      expect(result).toBeNull()
    })

    it('should handle bookings without dtl_sequences', async () => {
      const mockData = [
        {
          job_reference: 'JOB1',
          partner_code: 'CLIENT1',
          job_status: 70,
          dtl_sequences: [],
        },
      ]

      const aggregation: ParsedQuery['aggregation'] = {
        groupBy: 'client',
        metric: 'teu',
        level: 'detail',
      }

      const result = await aggregateData(mockData, aggregation)
      expect(result).toEqual([])
    })
  })

  describe('getStatistics', () => {
    it('should calculate basic statistics', () => {
      const mockData = [
        {
          job_reference: 'JOB1',
          partner_code: 'CLIENT1',
          point_load: 'CNNGB',
          point_disch: 'USLAX',
          booking_confirmation_date: '2020-01-15',
          dtl_sequences: [
            { teus_booked: 2, nb_units: 2, net_weight_booked: 1000 },
          ],
        },
        {
          job_reference: 'JOB2',
          partner_code: 'CLIENT2',
          point_load: 'CNNGB',
          point_disch: 'USNYC',
          booking_confirmation_date: '2020-02-20',
          dtl_sequences: [
            { teus_booked: 3, nb_units: 3, net_weight_booked: 1500 },
          ],
        },
      ]

      const stats = getStatistics(mockData)

      expect(stats.total).toBe(2)
      expect(stats.totalTEU).toBe(5)
      expect(stats.totalUnits).toBe(5)
      expect(stats.totalWeight).toBe(2500)
      expect(stats.byClient).toHaveProperty('CLIENT1')
      expect(stats.byPOL).toHaveProperty('CNNGB')
      expect(stats.dateRange).toBeDefined()
    })

    it('should return empty stats for empty data', () => {
      const stats = getStatistics([])

      expect(stats.total).toBe(0)
      expect(stats.totalTEU).toBe(0)
      expect(stats.byClient).toEqual({})
      expect(stats.kpis).toBeDefined()
    })

    it('should calculate KPIs correctly', () => {
      const mockData = [
        {
          job_reference: 'JOB1',
          partner_code: 'CLIENT1',
          contract_type: 'spot',
          dtl_sequences: [
            { teus_booked: 10, reef_flag: false, haz_flag: false },
          ],
        },
        {
          job_reference: 'JOB2',
          partner_code: 'CLIENT1',
          contract_type: 'long-term',
          dtl_sequences: [
            { teus_booked: 5, reef_flag: true, haz_flag: false },
          ],
        },
        {
          job_reference: 'JOB3',
          partner_code: 'CLIENT2',
          contract_type: 'spot',
          dtl_sequences: [
            { teus_booked: 3, reef_flag: false, haz_flag: true },
          ],
        },
      ]

      const stats = getStatistics(mockData)

      expect(stats.kpis).toBeDefined()
      expect(stats.kpis.clientConcentrationIndex).toBeGreaterThan(0)
      expect(stats.kpis.avgTEUPerBooking).toBeGreaterThan(0)
      expect(stats.kpis.commodityMix).toBeDefined()
    })
  })
})

