import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import type { FacialActionUnit, GazeData } from '../../types/analysis'

interface LiveViewProps {
  videoRef: React.RefObject<HTMLVideoElement>
  landmarks?: number[][] | null
  actionUnits?: FacialActionUnit[]
  gaze?: GazeData | null
  isRecording?: boolean
  showOverlay?: boolean
}

const HIGH_INTENSITY_AUS = ['AU4', 'AU14', 'AU15', 'AU20']

export function LiveView({
  videoRef,
  landmarks,
  actionUnits = [],
  isRecording = false,
  showOverlay = true,
}: LiveViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !landmarks || !showOverlay) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw face mesh
    const alertAUs = actionUnits.filter(au => HIGH_INTENSITY_AUS.includes(au.au) && au.intensity > 0.3)
    const meshColor = alertAUs.length > 0 ? 'rgba(239, 68, 68, 0.6)' : 'rgba(0, 212, 170, 0.4)'

    ctx.strokeStyle = meshColor
    ctx.lineWidth = 0.5

    // Draw landmark points
    for (const lm of landmarks) {
      const x = lm[0] * canvas.width
      const y = lm[1] * canvas.height

      ctx.beginPath()
      ctx.arc(x, y, 1, 0, 2 * Math.PI)
      ctx.fillStyle = meshColor
      ctx.fill()
    }

    // Highlight active AUs
    for (const au of actionUnits) {
      if (au.intensity < 0.2) continue
      const isAlert = HIGH_INTENSITY_AUS.includes(au.au)
      const color = isAlert ? `rgba(239, 68, 68, ${au.intensity})` : `rgba(0, 212, 170, ${au.intensity})`

      ctx.fillStyle = color
      ctx.font = '10px monospace'
      ctx.fillText(`${au.au}`, 8, 20 + actionUnits.indexOf(au) * 14)
    }
  }, [landmarks, actionUnits, showOverlay])

  return (
    <div className="relative bg-bg-base rounded-xl overflow-hidden aspect-video">
      {/* Video feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover scale-x-[-1]"
      />

      {/* Canvas overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full scale-x-[-1] pointer-events-none"
        width={640}
        height={480}
      />

      {/* Recording indicator */}
      {isRecording && (
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <motion.div
            className="w-2.5 h-2.5 rounded-full bg-danger"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
          <span className="text-xs font-mono text-danger font-semibold tracking-widest">REC</span>
        </div>
      )}

      {/* Overlay toggle indicator */}
      {showOverlay && landmarks && (
        <div className="absolute bottom-3 right-3">
          <span className="text-xs font-mono text-primary opacity-70">MESH AKTIV</span>
        </div>
      )}

      {/* No camera state */}
      {!videoRef.current?.srcObject && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg-surface">
          <div className="w-16 h-16 rounded-full border-2 border-bg-border flex items-center justify-center mb-3">
            <span className="text-2xl">📷</span>
          </div>
          <p className="text-sm text-text-secondary">Kamera nicht aktiv</p>
        </div>
      )}
    </div>
  )
}
