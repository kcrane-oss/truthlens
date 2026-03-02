import { motion } from 'framer-motion'
import type { TimelineEvent } from '../../types/analysis'

interface TimelineProps {
  events: TimelineEvent[]
  duration: number        // total session duration ms
  currentTime: number     // current playback/session time ms
  onEventClick?: (event: TimelineEvent) => void
}

const SEVERITY_COLORS = {
  info: '#8888aa',
  low: '#00d4aa',
  medium: '#f59e0b',
  high: '#ef4444',
}

const EVENT_ICONS: Record<string, string> = {
  microexpression: '👁',
  voice_anomaly: '🎙',
  gaze_shift: '👀',
  posture_change: '🧍',
  incongruence: '⚡',
  suppression: '🔇',
  baseline_deviation: '📊',
  affect_leak: '💧',
  pause_cluster: '⏸',
  breath_change: '💨',
}

export function Timeline({ events, duration, currentTime, onEventClick }: TimelineProps) {
  const durationSafe = duration || 1

  return (
    <div className="w-full">
      {/* Timeline header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-text-secondary uppercase tracking-widest font-medium">Timeline</span>
        <span className="text-xs font-mono text-text-muted">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      {/* Track */}
      <div className="relative h-12 bg-bg-elevated rounded-lg overflow-hidden">
        {/* Playhead */}
        <motion.div
          className="absolute top-0 bottom-0 w-0.5 bg-primary z-10"
          style={{ left: `${(currentTime / durationSafe) * 100}%` }}
          animate={{ left: `${(currentTime / durationSafe) * 100}%` }}
          transition={{ duration: 0.1 }}
        />

        {/* Events */}
        {events.map(event => {
          const left = (event.sessionTime / durationSafe) * 100
          const color = SEVERITY_COLORS[event.severity]

          return (
            <motion.button
              key={event.id}
              className="absolute top-1 -translate-x-1/2 flex flex-col items-center group"
              style={{ left: `${left}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.3 }}
              onClick={() => onEventClick?.(event)}
            >
              {/* Event dot */}
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 6px ${color}`,
                }}
              />

              {/* Vertical line */}
              <div
                className="w-px h-5"
                style={{ backgroundColor: color, opacity: 0.5 }}
              />

              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center z-20 pointer-events-none">
                <div className="bg-bg-elevated border border-bg-border rounded-lg p-2 w-48 text-left shadow-card">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-xs">{EVENT_ICONS[event.type] ?? '•'}</span>
                    <span className="text-xs font-semibold" style={{ color }}>{event.title}</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-tight">{event.description}</p>
                  <p className="text-xs text-text-muted mt-1 leading-tight">{event.contextualInterpretation}</p>
                </div>
              </div>
            </motion.button>
          )
        })}

        {/* Time markers */}
        {Array.from({ length: 5 }, (_, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px bg-bg-border opacity-50"
            style={{ left: `${(i + 1) * 20}%` }}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-2">
        {Object.entries(SEVERITY_COLORS).map(([severity, color]) => (
          <div key={severity} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-xs text-text-muted capitalize">{severity}</span>
          </div>
        ))}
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
