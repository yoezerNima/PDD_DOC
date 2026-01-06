/**
 * Type definitions for document generation API
 */

export interface DocumentGenerationRequest {
  title: string
  problemStatement: string
  objectives: string
  requirements: string
  manualSteps: string[]
  automationSteps: string[]
}

export interface DocumentGenerationResponse {
  fileName: string
  fileBase64: string
}

export interface DocumentGenerationError {
  error: string
  details?: string
}
