/**
 * Système de monitoring et métriques
 * Prêt pour intégration avec Sentry et autres services
 */

import { logger } from './logger'

interface Metric {
  name: string
  value: number
  tags?: Record<string, string>
  timestamp?: Date
}

class Monitoring {
  private metrics: Metric[] = []

  /**
   * Enregistre une métrique
   */
  recordMetric(name: string, value: number, tags?: Record<string, string>): void {
    const metric: Metric = {
      name,
      value,
      tags,
      timestamp: new Date(),
    }
    
    this.metrics.push(metric)
    
    // En production, envoyer à un service de monitoring (Sentry, DataDog, etc.)
    if (process.env.NODE_ENV === 'production') {
      // TODO: Intégrer avec Sentry ou autre service
      // Sentry.metrics.distribution(name, value, { tags })
    }
    
    logger.debug('Metric recorded', { name, value, tags })
  }

  /**
   * Enregistre une erreur pour monitoring
   */
  recordError(error: Error, context?: Record<string, any>): void {
    logger.error('Error recorded for monitoring', error, context)
    
    // En production, envoyer à Sentry
    if (process.env.NODE_ENV === 'production') {
      // TODO: Intégrer avec Sentry
      // Sentry.captureException(error, { extra: context })
    }
  }

  /**
   * Mesure le temps d'exécution d'une fonction
   */
  async measureTime<T>(
    name: string,
    fn: () => Promise<T>,
    tags?: Record<string, string>
  ): Promise<T> {
    const start = Date.now()
    try {
      const result = await fn()
      const duration = Date.now() - start
      this.recordMetric(`${name}.duration`, duration, tags)
      this.recordMetric(`${name}.success`, 1, tags)
      return result
    } catch (error) {
      const duration = Date.now() - start
      this.recordMetric(`${name}.duration`, duration, tags)
      this.recordMetric(`${name}.error`, 1, tags)
      this.recordError(error as Error, { ...tags, operation: name })
      throw error
    }
  }

  /**
   * Obtient les métriques récentes (pour debug)
   */
  getMetrics(): Metric[] {
    return [...this.metrics]
  }

  /**
   * Réinitialise les métriques (pour tests)
   */
  reset(): void {
    this.metrics = []
  }
}

// Instance singleton
export const monitoring = new Monitoring()

// Export pour usage direct
export default monitoring

