"use client"

import { useEffect } from "react"
import { Card } from "./ui/card"
import { TypingIndicator } from "./typing-indicator"
import { useLanguage } from "@/contexts/LanguageContext"
import { MessageDisplay } from "./chat/MessageDisplay"
import { MessageActions } from "./chat/MessageActions"
import { MessageValidation } from "./chat/MessageValidation"
import { ChatInput } from "./chat/ChatInput"
import { SuggestedQueries } from "./chat/SuggestedQueries"
import { useChatHandlers } from "./chat/useChatHandlers"
import type { Message } from "@/types/components"

interface ChatAreaProps {
  onMenuClick?: () => void
}

export function ChatArea({ onMenuClick }: ChatAreaProps = {}) {
  const { t } = useLanguage()
  const suggestedQueries = t('suggestedQuestions') as string[]

  const {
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
    isTranscribing,
    handleSubmit,
    toggleSpeechRecognition,
    handleCopyMessage,
    handleShareMessage,
    handleExportPDF,
    handleNewChat,
    handleSuggestedQuery,
    scrollToBottom,
  } = useChatHandlers()

  // Écouter l'événement new-chat depuis le header
  useEffect(() => {
    const handleNewChatEvent = () => {
      handleNewChat()
    }
    window.addEventListener('new-chat', handleNewChatEvent)
    return () => window.removeEventListener('new-chat', handleNewChatEvent)
  }, [handleNewChat])

  // Scroller vers le dernier message quand il y a une nouvelle réponse
  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (lastMessage?.role === 'assistant') {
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
    } else if (lastMessage?.role === 'user') {
      scrollToBottom()
    }
  }, [messages, lastAssistantMessageRef, messagesContainerRef, scrollToBottom])

  return (
    <div className="flex-1 flex flex-col h-full w-full overflow-hidden">
      <div
        className="flex-1 overflow-y-auto px-2 sm:px-4 md:px-6 py-3 sm:py-6 md:py-8 min-h-0 overscroll-contain"
        ref={messagesContainerRef}
      >
        <div className="max-w-4xl mx-auto w-full">
          {messages.length === 0 ? (
            <SuggestedQueries queries={suggestedQueries} onSelectQuery={handleSuggestedQuery} />
          ) : (
            <div className="space-y-3 sm:space-y-4 md:space-y-6">
              {messages.map((msg, msgIndex) => {
                const isLastAssistantMessage = msg.role === 'assistant' && msgIndex === messages.length - 1
                return (
                  <div
                    key={msg.id}
                    ref={isLastAssistantMessage ? lastAssistantMessageRef : null}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                  >
                    <div className={`max-w-[92%] sm:max-w-[90%] md:max-w-3xl ${msg.role === 'user' ? 'w-auto' : 'w-full'}`}>
                      <MessageDisplay
                        message={msg}
                        onCopy={handleCopyMessage}
                        onShare={handleShareMessage}
                        onExportPDF={handleExportPDF}
                      />
                      {msg.role === 'assistant' && (
                        <>
                          <MessageActions
                            message={msg}
                            onCopy={handleCopyMessage}
                            onShare={handleShareMessage}
                            onExportPDF={handleExportPDF}
                          />
                          {msg.validation && !msg.statistics && (
                            <MessageValidation validation={msg.validation} />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )
              })}

              {isLoading && <TypingIndicator />}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      <div
        className="border-t px-2 sm:px-4 md:px-6 py-2.5 sm:py-3 md:py-4 backdrop-blur bg-background/95 transition-all duration-300 ease-in-out shrink-0 safe-area-bottom"
        style={{
          borderTopColor: 'var(--secondary)',
          borderTopWidth: '2px',
        }}
      >
        <ChatInput
          message={message}
          setMessage={setMessage}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          reasoningMode={reasoningMode}
          setReasoningMode={setReasoningMode}
          isListening={isListeningActive}
          onToggleListening={toggleSpeechRecognition}
          transcript={transcript}
        />
      </div>
    </div>
  )
}

