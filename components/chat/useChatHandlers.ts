/**
 * Hook personnalisé pour gérer la logique du chat
 * Extrait la logique métier de ChatArea pour améliorer la maintenabilité
 */

import { useState, useRef, useCallback, useEffect } from "react"
import { useToast } from "@/components/ui/use-toast"
import { useConversations } from "@/contexts/ConversationsContext"
import { useCanvas } from "@/contexts/CanvasContext"
import { useLanguage } from "@/contexts/LanguageContext"
import { useSpeechRecognition } from "@/hooks/use-speech-recognition"
import { useVoxtral } from "@/hooks/use-voxtral"
import type { Message } from "@/types/components"
import {
  exportMessageToPDF,
  exportConversationJSON,
  exportConversationCSV,
  shareMessage,
} from "./export-handlers"

export function useChatHandlers() {
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [reasoningMode, setReasoningMode] = useState<'fast' | 'reasoning'>('reasoning')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const lastAssistantMessageRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()
  const { t } = useLanguage()

  const {
    currentConversationId,
    createNewConversation,
    updateConversation,
    loadConversationById,
  } = useConversations()

  const { openCanvasLoading } = useCanvas()

  // Reconnaissance vocale
  const {
    isRecording: isVoxtralRecording,
    transcript: voxtralTranscript,
    error: voxtralError,
    isSupported: isVoxtralSupported,
    isTranscribing,
    startRecording: startVoxtralRecording,
    stopRecording: stopVoxtralRecording,
    resetTranscript: resetVoxtralTranscript,
  } = useVoxtral()

  const {
    isListening,
    transcript: webSpeechTranscript,
    error: speechError,
    isSupported: isSpeechSupported,
    startListening,
    stopListening,
    resetTranscript: resetWebSpeechTranscript,
  } = useSpeechRecognition()

  const isListeningActive = isVoxtralRecording || isListening
  const transcript = voxtralTranscript || webSpeechTranscript
  const speechErrorFinal = voxtralError || speechError
  const isSpeechSupportedFinal = isVoxtralSupported || isSpeechSupported

  // Mettre à jour le message avec la transcription
  useEffect(() => {
    if (transcript && transcript !== message) {
      setMessage(transcript)
    }
  }, [transcript, message])

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const scrollToLastAssistantMessage = useCallback(() => {
    setTimeout(() => {
      if (lastAssistantMessageRef.current && messagesContainerRef.current) {
        const container = messagesContainerRef.current
        const messageEl = lastAssistantMessageRef.current
        const messageRect = messageEl.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()

        if (messageRect.top < containerRect.top || messageRect.top > containerRect.bottom - 100) {
          const scrollTop = container.scrollTop + messageRect.top - containerRect.top - 80
          container.scrollTo({ top: scrollTop, behavior: 'smooth' })
        }
      }
    }, 150)
  }, [])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || isLoading) return

    openCanvasLoading(t('generating') as string)

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message.trim(),
      timestamp: new Date(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setMessage("")
    setIsLoading(true)

    let convId = currentConversationId
    if (!convId) {
      convId = createNewConversation(userMessage.content)
    }

    if (convId) {
      updateConversation(convId, updatedMessages)
    }

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: userMessage.content,
          conversationHistory: messages.map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to get response')
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.data.text,
        timestamp: new Date(),
        validation: data.data.validation,
        statistics: data.data.statistics,
        charts: data.data.charts,
        rawData: data.data.rawData || [],
        proactiveInsights: data.data.proactiveInsights,
        filtersApplied: data.data.filtersApplied,
        period: data.data.period,
        rowsAnalyzed: data.data.rowsAnalyzed,
      }

      const finalMessages = [...updatedMessages, assistantMessage]
      setMessages(finalMessages)

      if (convId) {
        updateConversation(convId, finalMessages)
      }

      setTimeout(scrollToLastAssistantMessage, 100)
    } catch (error: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ Error: ${error.message}. Please try again or rephrase your question.`,
        timestamp: new Date(),
        validation: {
          valid: false,
          confidence: 0,
          errors: [error.message],
          warnings: [],
        },
      }

      const finalMessages = [...updatedMessages, errorMessage]
      setMessages(finalMessages)

      if (convId) {
        updateConversation(convId, finalMessages)
      }
    } finally {
      setIsLoading(false)
    }
  }, [message, messages, isLoading, currentConversationId, createNewConversation, updateConversation, openCanvasLoading, t, scrollToLastAssistantMessage])

  const toggleSpeechRecognition = useCallback(() => {
    if (isListeningActive) {
      if (isVoxtralRecording) {
        stopVoxtralRecording()
      }
      if (isListening) {
        stopListening()
      }
    } else {
      if (isSpeechSupported) {
        resetWebSpeechTranscript()
        setMessage("")
        startListening()
        toast({
          title: t('listeningConfig') as string,
          description: t('listeningDesc') as string,
          duration: 2000,
        })
      } else if (isVoxtralSupported) {
        resetVoxtralTranscript()
        setMessage("")
        startVoxtralRecording()
        toast({
          title: t('recording') as string,
          description: t('recordingDesc') as string,
          duration: 2000,
        })
      } else {
        toast({
          title: t('speechErrorAuth') as string,
          description: t('speechErrorAuthDesc') as string,
          variant: "destructive",
        })
      }
    }
  }, [isListeningActive, isVoxtralRecording, isListening, isSpeechSupported, isVoxtralSupported, stopVoxtralRecording, stopListening, resetWebSpeechTranscript, resetVoxtralTranscript, startListening, startVoxtralRecording, setMessage, toast, t])

  const handleCopyMessage = useCallback((content: string) => {
    navigator.clipboard.writeText(content)
    toast({
      title: t('copied') as string,
      description: t('copiedDesc') as string,
    })
  }, [toast, t])

  const handleShareMessage = useCallback(async (msg: Message) => {
    if (!currentConversationId) {
      toast({
        title: t('shareError') as string,
        description: t('shareErrorNoActive') as string,
        variant: "destructive",
      })
      return
    }

    try {
      const shareText = await shareMessage(msg, currentConversationId, loadConversationById)

      if (navigator.share && navigator.canShare) {
        try {
          const conv = await loadConversationById(currentConversationId)
          await navigator.share({
            title: `Rapport CMA CGM - ${conv?.title || 'Conversation'}`,
            text: shareText,
            url: shareText.split('\n').pop() || '',
          })
          toast({
            title: t('shareSuccess') as string,
            description: t('shareSuccessDesc') as string,
          })
          return
        } catch (shareError: any) {
          if (shareError.name !== 'AbortError') {
            console.error('Erreur Web Share API:', shareError)
          }
        }
      }

      await navigator.clipboard.writeText(shareText)
      toast({
        title: t('linkCopied') as string,
        description: t('linkCopiedDesc') as string,
      })
    } catch (error: any) {
      toast({
        title: t('shareError') as string,
        description: error.message || t('shareError') as string,
        variant: "destructive",
      })
    }
  }, [currentConversationId, loadConversationById, toast, t])

  const handleExportPDF = useCallback(async (msg: Message) => {
    try {
      await exportMessageToPDF(msg)
      toast({
        title: t('pdfDownloaded') as string,
        description: t('pdfSavedAs') as string,
      })
    } catch (error: any) {
      toast({
        title: t('error') as string,
        description: t('pdfError') as string,
        variant: "destructive",
      })
    }
  }, [toast, t])

  const handleExportJSON = useCallback(async () => {
    try {
      await exportConversationJSON(currentConversationId, loadConversationById)
      toast({
        title: t('exported') as string,
        description: t('downloadedAs') as string,
      })
    } catch (error: any) {
      toast({
        title: "No conversation",
        description: "Start a conversation first to export",
        variant: "destructive",
      })
    }
  }, [currentConversationId, loadConversationById, toast, t])

  const handleExportCSV = useCallback(async () => {
    try {
      await exportConversationCSV(currentConversationId, loadConversationById)
      toast({
        title: t('exported') as string,
        description: t('downloadedAs') as string,
      })
    } catch (error: any) {
      toast({
        title: "No conversation",
        description: "Start a conversation first to export",
        variant: "destructive",
      })
    }
  }, [currentConversationId, loadConversationById, toast, t])

  const handleNewChat = useCallback(() => {
    setMessages([])
    const newId = createNewConversation()
    toast({
      title: t('newChatStarted') as string,
      description: t('readyForQuestions') as string,
    })
  }, [createNewConversation, toast, t])

  const handleSuggestedQuery = useCallback((query: string) => {
    setMessage(query)
  }, [])

  // Charger la conversation courante
  useEffect(() => {
    const loadConv = async () => {
      if (isLoading) return

      if (currentConversationId) {
        const conv = await loadConversationById(currentConversationId)
        if (conv && conv.messages && conv.messages.length > 0) {
          setMessages(conv.messages)
        }
      } else {
        setMessages([])
      }
    }
    loadConv()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentConversationId, loadConversationById])

  // Arrêter l'écoute quand on envoie le message
  useEffect(() => {
    if (isLoading && isListeningActive) {
      if (isVoxtralRecording) {
        stopVoxtralRecording()
      }
      if (isListening) {
        stopListening()
      }
    }
  }, [isLoading, isListeningActive, isVoxtralRecording, isListening, stopVoxtralRecording, stopListening])

  return {
    message,
    setMessage,
    messages,
    isLoading,
    reasoningMode,
    setReasoningMode,
    messagesEndRef,
    messagesContainerRef,
    lastAssistantMessageRef,
    isListeningActive,
    transcript,
    speechErrorFinal,
    isSpeechSupportedFinal,
    isTranscribing,
    handleSubmit,
    toggleSpeechRecognition,
    handleCopyMessage,
    handleShareMessage,
    handleExportPDF,
    handleExportJSON,
    handleExportCSV,
    handleNewChat,
    handleSuggestedQuery,
    scrollToBottom,
  }
}

