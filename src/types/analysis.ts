// Facial Action Coding System (FACS) — Ekman & Friesen
export interface FacialActionUnit {
  au: string          // e.g. "AU1", "AU4", "AU12"
  name: string        // e.g. "Inner Brow Raise"
  intensity: number   // 0.0 - 1.0 (FACS A-E scale mapped)
  confidence: number  // 0.0 - 1.0
  timestamp: number   // ms since session start
}

export interface GazeData {
  x: number           // normalized -1.0 to 1.0 (left-right)
  y: number           // normalized -1.0 to 1.0 (up-down)
  blinkRate: number   // blinks per minute
  pupilDilation: number // relative, 0.0 - 1.0
  fixationDuration: number // ms
  saccadeVelocity: number  // deg/s estimate
  timestamp: number
}

export interface PoseData {
  headPitch: number   // degrees
  headYaw: number     // degrees
  headRoll: number    // degrees
  shoulderTension: number  // 0.0 - 1.0
  gestureRate: number      // gestures per minute
  bodyOpenness: number     // 0.0 - 1.0
  selfTouch: boolean
  timestamp: number
}

export interface VoiceMetrics {
  pitch: number         // Hz
  pitchVariance: number // Hz std dev over window
  speechRate: number    // words per minute estimate
  pauseFrequency: number // pauses per minute
  pauseDuration: number  // avg ms
  volume: number         // dB relative
  voiceQuality: number   // 0.0 - 1.0 (clarity/tremor)
  microPauses: number    // <200ms pauses per minute
  timestamp: number
}

export interface VitalSigns {
  heartRateEstimate: number | null  // bpm via rPPG (optional)
  hrv: number | null                // ms RMSSD
  respirationRate: number | null    // breaths per minute
  skinFlushIndex: number | null     // 0.0 - 1.0
  timestamp: number
}

export interface CongruenceScore {
  overall: number       // 0 - 100
  faceVoice: number     // 0 - 100
  faceBody: number      // 0 - 100
  voiceBody: number     // 0 - 100
  verbalNonverbal: number // 0 - 100
  confidence: number    // 0 - 100
  timestamp: number
}

export interface AnalysisFrame {
  timestamp: number
  sessionTime: number   // ms since session start
  actionUnits: FacialActionUnit[]
  gaze: GazeData | null
  pose: PoseData | null
  voice: VoiceMetrics | null
  vitals: VitalSigns | null
  congruence: CongruenceScore
  flags: FrameFlag[]
}

export type FrameFlagSeverity = 'info' | 'low' | 'medium' | 'high'

export interface FrameFlag {
  id: string
  type: TimelineEventType
  severity: FrameFlagSeverity
  description: string
  channels: ('face' | 'voice' | 'body' | 'vitals')[]
  auCodes?: string[]
  contextNote?: string  // injected by ContextEngine
}

export type TimelineEventType =
  | 'microexpression'
  | 'voice_anomaly'
  | 'gaze_shift'
  | 'posture_change'
  | 'incongruence'
  | 'suppression'
  | 'baseline_deviation'
  | 'affect_leak'
  | 'pause_cluster'
  | 'breath_change'

export interface TimelineEvent {
  id: string
  sessionTime: number   // ms
  type: TimelineEventType
  severity: FrameFlagSeverity
  title: string
  description: string
  contextualInterpretation: string
  channels: string[]
  auCodes?: string[]
  duration: number      // ms
  frameIndex: number
}
