/**
 * Rate Limiting Middleware
 * Protège les routes API contre les abus
 * Utilise un cache en mémoire (peut être remplacé par Redis en production)
 */

interface RateLimitOptions {
  interval: number // Fenêtre de temps en ms
  limit: number // Nombre de requêtes autorisées
}

interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
  retryAfter?: number
}

// Cache en mémoire (Map<identifier, { count: number, resetTime: number }>)
const rateLimitCache = new Map<string, { count: number; resetTime: number }>()

// Nettoyer le cache toutes les 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of rateLimitCache.entries()) {
    if (value.resetTime < now) {
      rateLimitCache.delete(key)
    }
  }
}, 5 * 60 * 1000)

/**
 * Vérifie si une requête dépasse la limite de taux
 * @param identifier Identifiant unique (IP, user ID, etc.)
 * @param options Options de rate limiting
 * @returns Résultat avec success, remaining, etc.
 */
export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions
): RateLimitResult {
  const now = Date.now()
  const cached = rateLimitCache.get(identifier)

  // Si pas de cache ou cache expiré, créer une nouvelle entrée
  if (!cached || cached.resetTime < now) {
    rateLimitCache.set(identifier, {
      count: 1,
      resetTime: now + options.interval,
    })

    return {
      success: true,
      limit: options.limit,
      remaining: options.limit - 1,
      reset: now + options.interval,
    }
  }

  // Incrémenter le compteur
  cached.count++

  // Vérifier si la limite est dépassée
  if (cached.count > options.limit) {
    const retryAfter = Math.ceil((cached.resetTime - now) / 1000)

    return {
      success: false,
      limit: options.limit,
      remaining: 0,
      reset: cached.resetTime,
      retryAfter,
    }
  }

  return {
    success: true,
    limit: options.limit,
    remaining: options.limit - cached.count,
    reset: cached.resetTime,
  }
}

/**
 * Extrait l'identifiant depuis une requête Next.js
 * Utilise l'IP de la requête
 */
export function getRateLimitIdentifier(request: Request): string {
  // Essayer d'obtenir l'IP depuis les headers
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwarded?.split(',')[0] || realIp || 'unknown'

  return `rate-limit:${ip}`
}

/**
 * Middleware de rate limiting pour Next.js API routes
 * @param request Requête Next.js
 * @param options Options de rate limiting
 * @returns Response avec headers de rate limit ou null si OK
 */
export function rateLimitMiddleware(
  request: Request,
  options: RateLimitOptions
): Response | null {
  const identifier = getRateLimitIdentifier(request)
  const result = checkRateLimit(identifier, options)

  if (!result.success) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Rate limit exceeded. Please try again later.',
        retryAfter: result.retryAfter,
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': result.limit.toString(),
          'X-RateLimit-Remaining': result.remaining.toString(),
          'X-RateLimit-Reset': new Date(result.reset).toISOString(),
          'Retry-After': result.retryAfter?.toString() || '60',
        },
      }
    )
  }

  // Ajouter les headers même en cas de succès
  return null
}

// Configurations prédéfinies
export const RATE_LIMITS = {
  // Route query : 10 requêtes par minute (coûteux en LLM)
  QUERY: {
    interval: 60 * 1000, // 1 minute
    limit: 10,
  },
  // Route transcribe : 20 requêtes par minute
  TRANSCRIBE: {
    interval: 60 * 1000, // 1 minute
    limit: 20,
  },
  // Route events : 30 requêtes par minute
  EVENTS: {
    interval: 60 * 1000, // 1 minute
    limit: 30,
  },
  // Limite générale : 100 requêtes par minute
  GENERAL: {
    interval: 60 * 1000, // 1 minute
    limit: 100,
  },
} as const

