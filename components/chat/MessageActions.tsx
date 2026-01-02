"use client"

import { Button } from "@/components/ui/button"
import { Copy, Share2, FileDown } from "lucide-react"
import type { Message } from "@/types/components"
import { useIsMobile } from "@/hooks/use-mobile"

interface MessageActionsProps {
  message: Message
  onCopy: (content: string) => void
  onShare: (msg: Message) => void
  onExportPDF: (msg: Message) => void
}

export function MessageActions({ message, onCopy, onShare, onExportPDF }: MessageActionsProps) {
  const isMobile = useIsMobile()

  return (
    <div className="flex gap-1.5 sm:gap-2 mt-2 sm:mt-3 flex-wrap">
      <Button
        size="sm"
        onClick={() => onCopy(message.content)}
        className="h-7 sm:h-8 text-[10px] sm:text-xs px-2 sm:px-3 bg-background border border-border text-foreground hover:bg-foreground/5 transition-all duration-200 ease-in-out hover:scale-105 active:scale-95 touch-manipulation"
      >
        <Copy className="h-3 w-3 mr-1 sm:mr-1.5 transition-transform duration-200 ease-in-out" />
        <span className="hidden xs:inline">Copy</span>
      </Button>
      <Button
        size="sm"
        onClick={() => onShare(message)}
        className={`h-7 sm:h-8 text-[10px] sm:text-xs px-2 sm:px-3 bg-primary hover:bg-primary/90 text-primary-foreground border border-primary shadow-sm transition-all font-medium touch-manipulation ${isMobile ? 'active:scale-95' : 'hover:scale-105'}`}
        title="Partager ce message"
      >
        <Share2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5" />
        <span className="hidden xs:inline">Share</span>
      </Button>
      {message.statistics && message.statistics.total > 0 && (
        <Button
          size="sm"
          onClick={() => onExportPDF(message)}
          className={`h-7 sm:h-8 text-[10px] sm:text-xs px-2 sm:px-3 bg-secondary hover:bg-secondary/90 text-secondary-foreground border border-secondary shadow-sm transition-all font-medium touch-manipulation ${isMobile ? 'active:scale-95' : 'hover:scale-105'}`}
          title="Télécharger ce rapport en PDF"
        >
          <FileDown className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5" />
          PDF
        </Button>
      )}
    </div>
  )
}

