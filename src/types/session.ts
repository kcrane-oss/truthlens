import type { AnalysisFrame, TimelineEvent, CongruenceScore } from './analysis'
import type { ContextProfile, BaselineData } from './context'

export type SessionState =
  | 'idle'
  | 'baseline'
  | 'recording'
  | 'paused'
  | 'processing'
  | 'complete'
  | 'error'

export interface Recording {
  id: string
  sessionId: string
  startTime: number
  endTime?: number
  durationMs?: number
  videoBlob?: Blob
  videoUrl?: string
  frameCount: number
  fps: number
}

export interface SessionSummary {
  avgCongruence: number
  minCongruence: number
  maxCongruence: number
  totalEvents: number
  highSeverityEvents: number
  dominantAUs: string[]
  keyInsights: string[]
  contextualSummary: string
}

export interface Session {
  id: string
  createdAt: number
  updatedAt: number
  name: string
  state: SessionState

  // Context
  contextProfile?: ContextProfile
  baseline?: BaselineData

  // Data
  frames: AnalysisFrame[]
  events: TimelineEvent[]
  recordings: Recording[]

  // Results
  summary?: SessionSummary
  congruenceHistory: CongruenceScore[]

  // Metadata
  durationMs?: number
  notes?: string
  tags?: string[]
}
