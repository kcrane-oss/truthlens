import type { VoiceMetrics } from '../../types/analysis'

/**
 * AudioPipeline
 * Web Audio API setup with YIN pitch detection algorithm
 * and pause/silence detection.
 * 
 * YIN Algorithm Reference:
 * de Cheveigné, A. & Kawahara, H. (2002). YIN, a fundamental frequency estimator
 * for speech and music. J. Acoust. Soc. Am. 111(4), 1917-1930.
 */

export interface AudioConfig {
  sampleRate: number
  fftSize: number
  smoothingTimeConstant: number
  minPitch: number    // Hz, default 80 (human voice low)
  maxPitch: number    // Hz, default 400 (human voice high)
}

const DEFAULT_CONFIG: AudioConfig = {
  sampleRate: 44100,
  fftSize: 2048,
  smoothingTimeConstant: 0.8,
  minPitch: 80,
  maxPitch: 400,
}

export class AudioPipeline {
  private context: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private source: MediaStreamAudioSourceNode | null = null
  private stream: MediaStream | null = null
  private buffer: Float32Array
  private config: AudioConfig

  // Metrics state
  private pitchHistory: number[] = []
  private volumeHistory: number[] = []
  private pauseStartTime: number | null = null
  private pauseCount = 0
  private microPauseCount = 0
  private pauseDurations: number[] = []
  private sessionStart = 0
  private isRunning = false

  // Silence detection
  private silenceThreshold = -45 // dB
  private isSilent = false
  private lastSpeechTime = 0

  constructor(config: Partial<AudioConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.buffer = new Float32Array(this.config.fftSize)
  }

  async initialize(stream?: MediaStream): Promise<void> {
    this.context = new AudioContext({ sampleRate: this.config.sampleRate })

    if (stream) {
      this.stream = stream
    } else {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: this.config.sampleRate,
        },
      })
    }

    this.source = this.context.createMediaStreamSource(this.stream)
    this.analyser = this.context.createAnalyser()
    this.analyser.fftSize = this.config.fftSize
    this.analyser.smoothingTimeConstant = this.config.smoothingTimeConstant

    this.source.connect(this.analyser)
    this.sessionStart = Date.now()
    this.isRunning = true
  }

  getMetrics(timestamp: number): VoiceMetrics | null {
    if (!this.analyser || !this.isRunning) return null

    this.analyser.getFloatTimeDomainData(this.buffer)

    const pitch = this.yinPitchDetect(this.buffer, this.config.sampleRate)
    const volume = this.computeRMS(this.buffer)
    const volumeDb = volume > 0 ? 20 * Math.log10(volume) : -100

    // Update histories
    if (pitch > 0) this.pitchHistory.push(pitch)
    if (this.pitchHistory.length > 100) this.pitchHistory.shift()
    this.volumeHistory.push(volumeDb)
    if (this.volumeHistory.length > 50) this.volumeHistory.shift()

    // Silence/pause detection
    const currentlySilent = volumeDb < this.silenceThreshold

    if (currentlySilent && !this.isSilent) {
      this.pauseStartTime = timestamp
      this.isSilent = true
    } else if (!currentlySilent && this.isSilent && this.pauseStartTime !== null) {
      const pauseDuration = timestamp - this.pauseStartTime
      if (pauseDuration >= 20 && pauseDuration < 200) {
        this.microPauseCount++
      } else if (pauseDuration >= 200) {
        this.pauseCount++
        this.pauseDurations.push(pauseDuration)
      }
      this.isSilent = false
      this.pauseStartTime = null
      this.lastSpeechTime = timestamp
    }

    const minutesElapsed = (timestamp - this.sessionStart) / 60000

    const avgPitch = this.pitchHistory.length > 0
      ? this.pitchHistory.reduce((s, v) => s + v, 0) / this.pitchHistory.length
      : 0

    const pitchVariance = this.computeVariance(this.pitchHistory)
    const avgPauseDuration = this.pauseDurations.length > 0
      ? this.pauseDurations.reduce((s, v) => s + v, 0) / this.pauseDurations.length
      : 0

    return {
      pitch: pitch > 0 ? pitch : avgPitch,
      pitchVariance,
      speechRate: 0, // Would require ASR for accurate WPM
      pauseFrequency: minutesElapsed > 0 ? this.pauseCount / minutesElapsed : 0,
      pauseDuration: avgPauseDuration,
      volume: volumeDb,
      voiceQuality: this.computeVoiceQuality(),
      microPauses: minutesElapsed > 0 ? this.microPauseCount / minutesElapsed : 0,
      timestamp,
    }
  }

  /**
   * YIN Pitch Detection Algorithm
   * de Cheveigné & Kawahara (2002)
   */
  private yinPitchDetect(buffer: Float32Array, sampleRate: number): number {
    const bufferSize = buffer.length
    const halfBufferSize = Math.floor(bufferSize / 2)
    const yinBuffer = new Float32Array(halfBufferSize)

    // Step 1: Difference function
    yinBuffer[0] = 1.0
    let runningSum = 0

    for (let tau = 1; tau < halfBufferSize; tau++) {
      let sum = 0
      for (let i = 0; i < halfBufferSize; i++) {
        const delta = buffer[i] - buffer[i + tau]
        sum += delta * delta
      }
      yinBuffer[tau] = sum
      runningSum += sum
      // Step 2: Cumulative mean normalized difference function
      yinBuffer[tau] = yinBuffer[tau] * tau / runningSum
    }

    // Step 3: Find minimum below threshold
    const threshold = 0.15
    let tau = 2

    while (tau < halfBufferSize) {
      if (yinBuffer[tau] < threshold) {
        while (tau + 1 < halfBufferSize && yinBuffer[tau + 1] < yinBuffer[tau]) {
          tau++
        }
        break
      }
      tau++
    }

    if (tau === halfBufferSize || yinBuffer[tau] >= threshold) return -1

    // Step 4: Parabolic interpolation for refinement
    let betterTau: number
    const x0 = tau < 1 ? tau : tau - 1
    const x2 = tau + 1 < halfBufferSize ? tau + 1 : tau

    if (x0 === tau) {
      betterTau = yinBuffer[tau] <= yinBuffer[x2] ? tau : x2
    } else if (x2 === tau) {
      betterTau = yinBuffer[tau] <= yinBuffer[x0] ? tau : x0
    } else {
      const s0 = yinBuffer[x0], s1 = yinBuffer[tau], s2 = yinBuffer[x2]
      betterTau = tau + (s2 - s0) / (2 * (2 * s1 - s2 - s0))
    }

    const frequency = sampleRate / betterTau

    if (frequency < this.config.minPitch || frequency > this.config.maxPitch) return -1
    return frequency
  }

  private computeRMS(buffer: Float32Array): number {
    let sum = 0
    for (let i = 0; i < buffer.length; i++) {
      sum += buffer[i] * buffer[i]
    }
    return Math.sqrt(sum / buffer.length)
  }

  private computeVariance(values: number[]): number {
    if (values.length < 2) return 0
    const mean = values.reduce((s, v) => s + v, 0) / values.length
    return Math.sqrt(values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length)
  }

  private computeVoiceQuality(): number {
    // Approximation based on pitch consistency
    if (this.pitchHistory.length < 10) return 0.7
    const variance = this.computeVariance(this.pitchHistory.slice(-20))
    // High variance = potentially tremor/stress; normalize to 0-1
    return Math.max(0, Math.min(1, 1 - variance / 100))
  }

  destroy(): void {
    this.isRunning = false
    this.source?.disconnect()
    this.stream?.getTracks().forEach(t => t.stop())
    this.context?.close()
    this.context = null
    this.analyser = null
    this.source = null
    this.stream = null
  }
}
