import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Simple client creation - Next.js handles module caching
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: false,
    },
    global: {
      headers: {
        'x-client-info': 'cma-cgm-talk-to-data',
      },
    },
    db: {
      schema: 'public',
    },
    // Augmenter le timeout pour les grandes requêtes (filtres géographiques)
    // Par défaut c'est 60s, on passe à 120s
  }
)

// Re-export types from centralized types directory
export type {
  Event,
  EventLabel,
  EventLocation,
  EventMedia,
  EventUser,
  UserMetric,
  Booking,
  DtlSequence,
  JobStatus,
} from '@/types/database'

export { JOB_STATUS } from '@/types/database'

// Helper functions
export async function testConnection() {
  try {
    if (!supabaseUrl || !supabaseAnonKey) {
      return { success: false, message: 'Missing Supabase environment variables' }
    }
    // Test avec la table bookings
    const { data, error } = await supabase.from('bookings').select('job_reference').limit(1)
    if (error) throw error
    return { success: true, message: 'Connected to Supabase successfully!', data }
  } catch (error: any) {
    return { success: false, message: `Connection failed: ${error.message || error}` }
  }
}

export async function getEventsCount() {
  try {
    if (!supabaseUrl || !supabaseAnonKey) {
      return { success: false, error: 'Missing Supabase environment variables', count: 0 }
    }
    const { count, error } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })

    if (error) throw error
    return { success: true, count }
  } catch (error: any) {
    return { success: false, error: error.message, count: 0 }
  }
}
