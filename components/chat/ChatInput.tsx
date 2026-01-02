"use client"

import { useState, FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { FileText, Send, Mic, MicOff, Zap, Brain, ChevronDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useIsMobile } from "@/hooks/use-mobile"
import { useLanguage } from "@/contexts/LanguageContext"

interface ChatInputProps {
  message: string
  setMessage: (value: string) => void
  onSubmit: (e: FormEvent) => void
  isLoading: boolean
  reasoningMode: 'fast' | 'reasoning'
  setReasoningMode: (mode: 'fast' | 'reasoning') => void
  isListening: boolean
  onToggleListening: () => void
  transcript?: string
}

export function ChatInput({
  message,
  setMessage,
  onSubmit,
  isLoading,
  reasoningMode,
  setReasoningMode,
  isListening,
  onToggleListening,
  transcript,
}: ChatInputProps) {
  const isMobile = useIsMobile()
  const { t } = useLanguage()

  // Mettre à jour le message avec la transcription via useEffect dans le parent

  return (
    <form onSubmit={onSubmit} className="max-w-4xl mx-auto">
      <div className="relative flex items-end gap-1 sm:gap-1.5 md:gap-2">
        <Button type="button" size="sm" className="mb-1.5 sm:mb-2 h-9 w-9 sm:h-10 sm:w-10 p-0 bg-background border border-border text-foreground transition-all duration-200 ease-in-out hover:bg-foreground/5 touch-manipulation shrink-0">
          <FileText className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-200 ease-in-out" />
        </Button>

        {/* Sélecteur de mode Rapide/Raisonnement */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mb-1.5 sm:mb-2 gap-1 sm:gap-1.5 px-2 sm:px-2.5 md:px-3 h-9 sm:h-10 bg-background border border-border text-foreground transition-all duration-200 ease-in-out hover:bg-foreground/5 touch-manipulation shrink-0"
            >
              {reasoningMode === 'fast' ? (
                <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-500" />
              ) : (
                <Brain className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-500" />
              )}
              <span className="hidden md:inline text-xs">
                {reasoningMode === 'fast' ? t('fastMode') : t('reasoningMode')}
              </span>
              <ChevronDown className="h-2.5 w-2.5 sm:h-3 sm:w-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem
              onClick={() => setReasoningMode('fast')}
              className="flex items-start gap-3 p-3 cursor-pointer data-[highlighted]:bg-accent/50"
            >
              <Zap className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">{t('fastMode')}</span>
                <span className="text-xs text-muted-foreground">{t('fastModeDesc')}</span>
              </div>
              {reasoningMode === 'fast' && (
                <CheckCircle className="h-4 w-4 text-primary ml-auto mt-0.5" />
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setReasoningMode('reasoning')}
              className="flex items-start gap-3 p-3 cursor-pointer data-[highlighted]:bg-accent/50"
            >
              <Brain className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="font-medium">{t('reasoningMode')}</span>
                <span className="text-xs text-muted-foreground">{t('reasoningModeDesc')}</span>
              </div>
              {reasoningMode === 'reasoning' && (
                <CheckCircle className="h-4 w-4 text-primary ml-auto mt-0.5" />
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex-1 relative">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('askQuestion') as string}
            className="min-h-[44px] sm:min-h-[52px] max-h-[200px] resize-none pr-12 sm:pr-14 text-sm sm:text-base bg-background border-border text-foreground placeholder:text-muted-foreground transition-all duration-200 ease-in-out focus:ring-2 focus:ring-primary/20 focus:border-primary touch-manipulation"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
                e.preventDefault()
                onSubmit(e)
              }
            }}
            disabled={isLoading}
          />
          <Button
            type="button"
            onClick={onToggleListening}
            size="sm"
            variant="ghost"
            className="absolute right-1 sm:right-2 bottom-1.5 sm:bottom-2 h-7 w-7 sm:h-8 sm:w-8 p-0 bg-background/80 hover:bg-foreground/10 border border-border/50 text-foreground transition-all duration-200 ease-in-out touch-manipulation"
            disabled={isLoading}
            title={isListening ? t('stopListening') as string : t('startListening') as string}
          >
            {isListening ? (
              <MicOff className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-500 animate-pulse" />
            ) : (
              <Mic className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
          </Button>
        </div>

        <Button
          type="submit"
          disabled={!message.trim() || isLoading}
          size="sm"
          className="mb-1.5 sm:mb-2 h-9 w-9 sm:h-10 sm:w-10 p-0 bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation shrink-0"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
          ) : (
            <Send className="h-4 w-4 sm:h-5 sm:w-5 transition-transform duration-200 ease-in-out" />
          )}
        </Button>
      </div>
    </form>
  )
}

