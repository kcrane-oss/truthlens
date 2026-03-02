import type { FaceFrameResult } from '../vision/FaceMeshPipeline'
import type { VoiceMetrics } from '../../types/analysis'
import type { CongruenceScore, AnalysisFrame, TimelineEvent, FrameFlag } from '../../types/analysis'
import type { ChannelWeights } from '../../context/ContextEngine'

interface FusionInput {
  face: FaceFrameResult | null
  voice: VoiceMetrics | null
  timestamp: number
  sessionTime: number
}

interface IncongruenceResult {
  score: number           // 0 - 100, higher = more incongruent
  flags: FrameFlag[]
  congruence: CongruenceScore
}

const DEFAULT_WEIGHTS: ChannelWeights = {
  face: 0.35,
  voice: 0.30,
  body: 0.20,
  vitals: 0.05,
  gaze: 0.10,
}

export class DataFusion {
  private frameBuffer: AnalysisFrame[] = []
  private readonly BUFFER_SIZE = 300  // ~10s at 30fps
  private weights: ChannelWeights = DEFAULT_WEIGHTS
  private frameCounter = 0

  setWeights(weights: ChannelWeights): void {
    this.weights = weights
  }

  processFrame(input: FusionInput): AnalysisFrame {
    const incongruence = this.computeIncongruence(input)

    const frame: AnalysisFrame = {
      timestamp: input.timestamp,
      sessionTime: input.sessionTime,
      actionUnits: input.face?.actionUnits ?? [],
      gaze: input.face?.gaze ?? null,
      pose: null,
      voice: input.voice,
      vitals: null,
      congruence: incongruence.congruence,
      flags: incongruence.flags,
    }

    this.frameBuffer.push(frame)
    if (this.frameBuffer.length > this.BUFFER_SIZE) this.frameBuffer.shift()
    this.frameCounter++

    return frame
  }

  private computeIncongruence(input: FusionInput): IncongruenceResult {
    const flags: FrameFlag[] = []
    let faceVoice = 100
    let faceBody = 100
    let voiceBody = 100
    let verbalNonverbal = 100

    const { face, voice } = input

    // Face-Voice congruence
    if (face && voice) {
      faceVoice = this.computeFaceVoiceCongruence(face, voice, flags, input.timestamp)
    }

    // Pitch-emotion congruence
    if (face && voice) {
      verbalNonverbal = this.computeVerbalNonverbalCongruence(face, voice, flags, input.timestamp)
    }

    const overall = Math.round(
      (faceVoice * 0.35 + faceBody * 0.25 + voiceBody * 0.2 + verbalNonverbal * 0.2)
    )

    const congruence: CongruenceScore = {
      overall: Math.max(0, Math.min(100, overall)),
      faceVoice: Math.max(0, Math.min(100, faceVoice)),
      faceBody: Math.max(0, Math.min(100, faceBody)),
      voiceBody: Math.max(0, Math.min(100, voiceBody)),
      verbalNonverbal: Math.max(0, Math.min(100, verbalNonverbal)),
      confidence: this.computeConfidence(input),
      timestamp: input.timestamp,
    }

    return { score: 100 - overall, flags, congruence }
  }

  private computeFaceVoiceCongruence(
    face: FaceFrameResult,
    voice: VoiceMetrics,
    flags: FrameFlag[],
    timestamp: number
  ): number {
    const aus = face.actionUnits
    let score = 100

    // High pitch + negative AUs = incongruence
    const negativeAUs = ['AU4', 'AU15', 'AU17', 'AU20']
    const hasNegativeFace = aus.some(au => negativeAUs.includes(au.au) && au.intensity > 0.3)

    if (hasNegativeFace && voice.pitch > 220 && voice.pitchVariance > 30) {
      // Negative face but elevated excited pitch — potential incongruence
      score -= 15
    }

    // Low pitch + smile = potential suppression or forced smile
    const hasSmile = aus.some(au => au.au === 'AU12' && au.intensity > 0.4)
    const hasDuchenne = aus.some(au => au.au === 'AU6' && au.intensity > 0.3)
    if (hasSmile && !hasDuchenne && voice.pitch < 160) {
      score -= 10
      flags.push({
        id: `flag_${timestamp}_social_smile`,
        type: 'incongruence',
        severity: 'low',
        description: 'Soziales Lächeln (AU12 ohne AU6) bei niedriger Stimmlage',
        channels: ['face', 'voice'],
        auCodes: ['AU12'],
      })
    }

    // Very flat voice + emotional face
    if (voice.pitchVariance < 5 && aus.some(au => au.intensity > 0.6)) {
      score -= 20
      flags.push({
        id: `flag_${timestamp}_flat_voice`,
        type: 'incongruence',
        severity: 'medium',
        description: 'Monotone Stimme bei starker Mimik-Aktivierung',
        channels: ['face', 'voice'],
      })
    }

    return Math.max(0, score)
  }

  private computeVerbalNonverbalCongruence(
    face: FaceFrameResult,
    voice: VoiceMetrics,
    flags: FrameFlag[],
    timestamp: number
  ): number {
    let score = 100
    const aus = face.actionUnits

    // Detect contempt (AU14 asymmetry)
    const au14 = aus.find(au => au.au === 'AU14' && au.intensity > 0.25)
    if (au14) {
      score -= 5
      flags.push({
        id: `flag_${timestamp}_contempt`,
        type: 'microexpression',
        severity: 'medium',
        description: 'AU14 (Contempt/Dimpler) aktiv',
        channels: ['face'],
        auCodes: ['AU14'],
      })
    }

    // Micro-pause cluster
    if (voice.microPauses > 15) {
      score -= 10
      flags.push({
        id: `flag_${timestamp}_micropause`,
        type: 'pause_cluster',
        severity: 'low',
        description: `Erhöhte Mikropausen-Rate: ${voice.microPauses.toFixed(1)}/min`,
        channels: ['voice'],
      })
    }

    return Math.max(0, score)
  }

  private computeConfidence(input: FusionInput): number {
    let confidence = 50
    if (input.face?.actionUnits && input.face.actionUnits.length > 3) confidence += 25
    if (input.voice && input.voice.volume > -40) confidence += 25
    return Math.min(100, confidence)
  }

  detectTimelineEvents(frames: AnalysisFrame[], sessionTime: number): TimelineEvent[] {
    const events: TimelineEvent[] = []
    const recentFrames = frames.slice(-30) // last ~1s at 30fps

    // Detect micro-expression bursts
    const microFlags = recentFrames.flatMap(f =>
      f.flags.filter(fl => fl.type === 'microexpression')
    )
    if (microFlags.length >= 3) {
      events.push({
        id: `evt_micro_${sessionTime}`,
        sessionTime,
        type: 'microexpression',
        severity: 'medium',
        title: 'Mikromimik-Cluster',
        description: `${microFlags.length} Mikro-Expressionen in 1s`,
        contextualInterpretation: 'Möglicherweise unterdrückte oder kurze emotionale Reaktion',
        channels: ['face'],
        auCodes: microFlags.flatMap(f => f.auCodes ?? []),
        duration: 1000,
        frameIndex: frames.length - 1,
      })
    }

    // Congruence drop
    if (recentFrames.length >= 10) {
      const recentCongruence = recentFrames.map(f => f.congruence.overall)
      const avgCongruence = recentCongruence.reduce((s, v) => s + v, 0) / recentCongruence.length
      if (avgCongruence < 55) {
        events.push({
          id: `evt_incon_${sessionTime}`,
          sessionTime,
          type: 'incongruence',
          severity: avgCongruence < 40 ? 'high' : 'medium',
          title: 'Kanal-Inkongruenz',
          description: `Kongruenz-Score: ${Math.round(avgCongruence)}%`,
          contextualInterpretation: 'Diskrepanz zwischen Kommunikationskanälen erkannt',
          channels: ['face', 'voice'],
          duration: 1000,
          frameIndex: frames.length - 1,
        })
      }
    }

    return events
  }

  getRecentFrames(count: number): AnalysisFrame[] {
    return this.frameBuffer.slice(-count)
  }
}
