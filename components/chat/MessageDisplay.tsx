"use client"

import { Card } from "@/components/ui/card"
import { StructuredReport } from "@/components/StructuredReport"
import type { Message } from "@/types/components"

interface MessageDisplayProps {
  message: Message
  onCopy: (content: string) => void
  onShare: (msg: Message) => void
  onExportPDF: (msg: Message) => void
}

export function MessageDisplay({ message, onCopy, onShare, onExportPDF }: MessageDisplayProps) {
  if (message.role === 'user') {
    return (
      <Card className="p-3 sm:p-4 bg-primary text-primary-foreground border border-primary/20 shadow-sm transition-all duration-200 ease-in-out hover:shadow-md" style={{
        color: 'var(--secondary-foreground)'
      }}>
        <p className="text-xs sm:text-sm font-medium transition-colors duration-200">{message.content}</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4 transition-all duration-300 ease-in-out">
      {message.statistics && message.statistics.total > 0 ? (
        <div className="transition-all duration-300 ease-in-out animate-in fade-in slide-in-from-left-2">
          <StructuredReport
            summary={message.content}
            statistics={message.statistics}
            charts={message.charts}
            proactiveInsights={message.proactiveInsights}
            filtersApplied={message.filtersApplied}
            period={message.period}
            rowsAnalyzed={message.rowsAnalyzed}
          />
        </div>
      ) : (
        <Card className="p-4 bg-card border border-border transition-all duration-200 ease-in-out hover:shadow-md animate-in fade-in slide-in-from-left-2" style={{
          color: 'var(--foreground)',
        }}>
          <div className="prose prose-sm max-w-none" style={{
            color: 'var(--foreground)',
          }}>
            <p className="whitespace-pre-wrap transition-colors duration-200" style={{
              color: 'var(--foreground)',
              opacity: 1,
            }}>{message.content}</p>
          </div>
        </Card>
      )}
    </div>
  )
}

