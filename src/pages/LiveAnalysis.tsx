import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Camera, Mic, MicOff, CameraOff, Square } from 'lucide-react'
import { CongruenceGauge } from '../components/analysis/CongruenceGauge'
import { ChannelBreakdown } from '../components/analysis/ChannelBreakdown'
import { Timeline } from '../components/analysis/Timeline'
import { InsightCards } from '../components/analysis/InsightCards'
import { LiveView } from '../components/analysis/LiveView'
import type { CongruenceScore, FacialActionUnit, VoiceMetrics, TimelineEvent } from '../types/analysis'
import { FaceMeshPipeline } from '../pipelines/vision/FaceMeshPipeline'
import { AudioPipeline } from '../pipelines/audio/AudioPipeline'
import { DataFusion } from '../pipelines/fusion/DataFusion'

export default function LiveAnalysis() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [micActive, setMicActive] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [sessionTime, setSessionTime] = useState(0)
  const [sessionStart, setSessionStart] = useState<number | null>(null)

  const [congruence, setCongruence] = useState<CongruenceScore | null>(null)
  const [actionUnits, setActionUnits] = useState<FacialActionUnit[]>([])
  const [voice, setVoice] = useState<VoiceMetrics | null>(null)
  const [landmarks, setLandmarks] = useState<number[][] | null>(null)
  const [events, setEvents] = useState<TimelineEvent[]>([])

  const facePipelineRef = useRef<FaceMeshPipeline | null>(null)
  const audioPipelineRef = useRef<AudioPipeline | null>(null)
  const fusionRef = useRef<DataFusion>(new DataFusion())
  const rafRef = useRef<number | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    streamRef.current = stream
    if (videoRef.current) {
      videoRef.current.srcObject = stream
      await videoRef.current.play()
    }

    // Init pipelines
    const facePipeline = new FaceMeshPipeline()
    await facePipeline.initialize()
    facePipelineRef.current = facePipeline

    const audioPipeline = new AudioPipeline()
    await audioPipeline.initialize(stream)
    audioPipelineRef.current = audioPipeline

    setCameraActive(true)
    setMicActive(true)
  }

  const startRecording = useCallback(() => {
    const start = Date.now()
    setSessionStart(start)
    setIsRecording(true)

    const loop = () => {
      const now = Date.now()
      const currentTime = now - start

      setSessionTime(currentTime)

      // Process face
      if (facePipelineRef.current && videoRef.current) {
        facePipelineRef.current.processFrame(videoRef.current, now).then(result => {
          if (result) {
            setActionUnits(result.actionUnits)
            setLandmarks(result.landmarks)

            const voiceMetrics = audioPipelineRef.current?.getMetrics(now) ?? null
            setVoice(voiceMetrics)

            const frame = fusionRef.current.processFrame({
              face: result,
              voice: voiceMetrics,
              timestamp: now,
              sessionTime: currentTime,
            })

            setCongruence(frame.congruence)

            // Check for new events
            const newEvents = fusionRef.current.detectTimelineEvents(
              fusionRef.current.getRecentFrames(90),
              currentTime
            )
            if (newEvents.length > 0) {
              setEvents(prev => [...prev, ...newEvents].slice(-100))
            }
          }
        })
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
  }, [])

  const stopRecording = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    setIsRecording(false)
  }

  const stopCamera = () => {
    stopRecording()
    streamRef.current?.getTracks().forEach(t => t.stop())
    facePipelineRef.current?.destroy()
    audioPipelineRef.current?.destroy()
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraActive(false)
    setMicActive(false)
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex flex-col lg:flex-row h-full gap-4 p-4">
      {/* Left: Camera + Controls */}
      <div className="flex-1 space-y-4">
        <LiveView
          videoRef={videoRef as React.RefObject<HTMLVideoElement>}
          landmarks={landmarks}
          actionUnits={actionUnits}
          isRecording={isRecording}
        />

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={cameraActive ? stopCamera : startCamera}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              cameraActive
                ? 'bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20'
                : 'bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20'
            }`}
          >
            {cameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
            {cameraActive ? 'Kamera stoppen' : 'Kamera starten'}
          </button>

          {cameraActive && !isRecording && (
            <motion.button
              onClick={startRecording}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-danger text-white hover:bg-danger/80 transition-colors"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-white" />
              Aufnahme starten
            </motion.button>
          )}

          {isRecording && (
            <button
              onClick={stopRecording}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-bg-elevated text-text-secondary border border-bg-border hover:border-text-muted transition-colors"
            >
              <Square className="w-4 h-4" />
              Stoppen
            </button>
          )}

          <div className="flex items-center gap-1.5 ml-auto">
            {micActive ? (
              <Mic className="w-4 h-4 text-primary" />
            ) : (
              <MicOff className="w-4 h-4 text-text-muted" />
            )}
          </div>
        </div>

        {/* Timeline */}
        {isRecording && (
          <Timeline
            events={events}
            duration={sessionTime}
            currentTime={sessionTime}
          />
        )}

        {/* Channel breakdown */}
        <ChannelBreakdown
          congruence={congruence}
          actionUnits={actionUnits}
          voice={voice}
          cameraActive={cameraActive}
          micActive={micActive}
        />
      </div>

      {/* Right: Score + Insights */}
      <div className="w-full lg:w-80 space-y-4">
        {/* Congruence gauge */}
        <div className="bg-bg-elevated border border-bg-border rounded-2xl p-6 flex flex-col items-center gap-4">
          <CongruenceGauge
            score={congruence?.overall ?? 0}
            confidence={congruence?.confidence ?? 0}
            size="lg"
            label="Gesamt-Kongruenz"
          />

          {isRecording && (
            <div className="flex items-center gap-2">
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-danger"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <span className="font-mono text-sm text-text-secondary">
                {formatTime(sessionTime)}
              </span>
            </div>
          )}
        </div>

        {/* Insights */}
        <InsightCards
          events={events}
          onDismiss={id => setEvents(prev => prev.filter(e => e.id !== id))}
        />
      </div>
    </div>
  )
}

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}
