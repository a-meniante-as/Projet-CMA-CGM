"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, AlertCircle } from "lucide-react"
import type { Message } from "@/types/components"

interface MessageValidationProps {
  validation: Message['validation']
}

export function MessageValidation({ validation }: MessageValidationProps) {
  if (!validation || validation.valid) {
    return null
  }

  return (
    <Alert
      className="border-red-500/30 bg-red-500/10"
    >
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
        <div className="flex-1">
          <AlertDescription>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold">
                Validation Issues
              </span>
              <span className="text-xs opacity-70">
                Confidence: {((validation.confidence || 0) * 100).toFixed(0)}%
              </span>
            </div>
            {validation.errors.length > 0 && (
              <div className="text-xs mt-1 space-y-0.5">
                {validation.errors.map((error, i) => (
                  <div key={i} className="text-red-400">• {error}</div>
                ))}
              </div>
            )}
            {validation.warnings.length > 0 && (
              <div className="text-xs mt-1 space-y-0.5">
                {validation.warnings.map((warning, i) => (
                  <div key={i} className="text-yellow-400">⚠ {warning}</div>
                ))}
              </div>
            )}
          </AlertDescription>
        </div>
      </div>
    </Alert>
  )
}

