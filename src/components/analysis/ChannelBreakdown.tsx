import { motion } from 'framer-motion'
import type { FacialActionUnit, VoiceMetrics, CongruenceScore } from '../../types/analysis'

interface ChannelCardProps {
  label: string
  score: number
  icon: string
  details: string[]
  active?: boolean
}

function ChannelCard({ label, score, icon, details, active = true }: ChannelCardProps) {
  const color = score >= 75 ? '#00d4aa' : score >= 50 ? '#f59e0b' : '#ef4444'

  return (
    <motion.div
      className="bg-bg-elevated border border-bg-border rounded-xl p-4"
      animate={{ opacity: active ? 1 : 0.4 }}
      whileHover={{ borderColor: color, scale: 1.01 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="text-sm font-semibold text-text-primary uppercase tracking-wider">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          {active && (
            <motion.div
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: color }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
          <span className="font-mono font-bold text-lg" style={{ color }}>
            {Math.round(score)}
          </span>
        </div>
      </div>

      {/* Score bar */}
      <div className="w-full h-1.5 bg-bg-base rounded-full mb-3 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Details */}
      <div className="space-y-1">
        {details.map((detail, i) => (
          <p key={i} className="text-xs text-text-secondary">{detail}</p>
        ))}
      </div>
    </motion.div>
  )
}

interface ChannelBreakdownProps {
  congruence: CongruenceScore | null
  actionUnits: FacialActionUnit[]
  voice: VoiceMetrics | null
  cameraActive?: boolean
  micActive?: boolean
}

export function ChannelBreakdown({
  congruence,
  actionUnits,
  voice,
  cameraActive = false,
  micActive = false,
}: ChannelBreakdownProps) {
  const dominantAUs = actionUnits
    .filter(au => au.intensity > 0.2)
    .slice(0, 3)
    .map(au => `${au.au} (${(au.intensity * 100).toFixed(0)}%)`)

  const faceDetails = dominantAUs.length > 0
    ? dominantAUs
    : ['Keine aktiven AUs erkannt']

  const voiceDetails = voice
    ? [
        `Pitch: ${voice.pitch.toFixed(0)} Hz ± ${voice.pitchVariance.toFixed(0)}`,
        `Pausen: ${voice.pauseFrequency.toFixed(1)}/min`,
        `Qualität: ${(voice.voiceQuality * 100).toFixed(0)}%`,
      ]
    : ['Kein Audio-Signal']

  return (
    <div className="grid grid-cols-2 gap-3">
      <ChannelCard
        label="Gesicht"
        score={congruence?.faceVoice ?? 0}
        icon="👤"
        details={faceDetails}
        active={cameraActive}
      />
      <ChannelCard
        label="Stimme"
        score={voice ? Math.round(voice.voiceQuality * 100) : 0}
        icon="🎙"
        details={voiceDetails}
        active={micActive}
      />
      <ChannelCard
        label="Körper"
        score={congruence?.faceBody ?? 0}
        icon="🧍"
        details={['Body-Tracking in Entwicklung', 'Haltungs-Analyse folgt']}
        active={false}
      />
      <ChannelCard
        label="Vitals"
        score={0}
        icon="❤️"
        details={['rPPG in Entwicklung', 'Herzrate-Schätzung folgt']}
        active={false}
      />
    </div>
  )
}
