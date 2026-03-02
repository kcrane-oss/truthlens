export type PresetCategory =
  | 'relationship'
  | 'psychological'
  | 'situational'
  | 'cultural'
  | 'medical'
  | 'substance'

export interface SituationPreset {
  id: string
  category: PresetCategory
  label: string
  description: string
  icon: string
  thresholdModifiers: ThresholdModifiers
  interpretationHints: string[]
  warningFlags: string[]
  suppressionFactors: string[]  // what this context suppresses/explains
  amplificationFactors: string[] // what this context amplifies signal of
}

export interface ThresholdModifiers {
  microexpressionSensitivity: number  // multiplier 0.5 - 2.0
  incongruenceWeight: number
  gazeWeight: number
  pauseWeight: number
  baselineStrictness: number          // 0.5 = lenient, 2.0 = strict
  falsePositiveBuffer: number         // probability reduction for false flags
}

export interface PsychProfile {
  name?: string
  age?: number
  gender?: string
  notes: string
  presets: SituationPreset[]
  customContext: string
}

export interface ContextProfile {
  id: string
  name: string
  createdAt: number
  updatedAt: number
  subject: PsychProfile
  situation: SituationPreset[]
  cultural: SituationPreset[]
  medical: SituationPreset[]
  substance: SituationPreset[]
  customOverride?: string
  systemPromptAdditions?: string
}

export interface BaselineData {
  sessionId: string
  capturedAt: number
  durationMs: number

  // Baseline values
  avgPitch: number
  pitchStdDev: number
  avgSpeechRate: number
  avgBlinkRate: number
  avgGazeStability: number
  avgPauseFrequency: number
  avgHeadMovement: number
  avgVoiceQuality: number

  // AU baseline intensities
  auBaselines: Record<string, number>

  // Congruence baseline
  baselineCongruence: number
}
