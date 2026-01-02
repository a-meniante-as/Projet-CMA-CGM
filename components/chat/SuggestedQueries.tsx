"use client"

import { Card } from "@/components/ui/card"
import { useIsMobile } from "@/hooks/use-mobile"
import { useLanguage } from "@/contexts/LanguageContext"

interface SuggestedQueriesProps {
  queries: string[]
  onSelectQuery: (query: string) => void
}

export function SuggestedQueries({ queries, onSelectQuery }: SuggestedQueriesProps) {
  const isMobile = useIsMobile()
  const { t } = useLanguage()

  return (
    <div className="text-center mb-6 sm:mb-8 md:mb-12 pt-2 sm:pt-4 md:pt-8">
      <div className="mb-4 sm:mb-6 md:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-2 sm:mb-3 md:mb-4 text-balance px-2" style={{ color: 'var(--primary)' }}>
          {t('appTitle')}
        </h1>
        <p className="text-xs sm:text-sm md:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
          {t('appSubtitle')}
        </p>
      </div>

      <div className="grid gap-2 sm:gap-3 px-1 sm:px-2">
        {queries.slice(0, isMobile ? 4 : 6).map((query, i) => (
          <Card
            key={i}
            className={`p-2.5 sm:p-3 md:p-4 bg-card/85 border border-border text-foreground hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer group touch-manipulation ${isMobile ? 'active:scale-[0.98]' : ''}`}
            onClick={() => onSelectQuery(query)}
          >
            <p className="text-xs sm:text-sm text-foreground group-hover:text-foreground text-left">{query}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

