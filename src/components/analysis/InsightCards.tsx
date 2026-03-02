import { motion, AnimatePresence } from 'framer-motion'
import type { TimelineEvent } from '../../types/analysis'

interface InsightCardProps {
  event: TimelineEvent
  onDismiss?: (id: string) => void
}

const SEVERITY_CONFIG = {
  info: { border: 'border-text-muted', glow: 'transparent', badge: 'bg-text-muted/10 text-text-muted' },
  low: { border: 'border-primary/40', glow: 'rgba(0,212,170,0.1)', badge: 'bg-primary/10 text-primary' },
  medium: { border: 'border-warning/40', glow: 'rgba(245,158,11,0.1)', badge: 'bg-warning/10 text-warning' },
  high: { border: 'border-danger/40', glow: 'rgba(239,68,68,0.1)', badge: 'bg-danger/10 text-danger' },
}

const TYPE_LABELS: Record<string, string> = {
  microexpression: 'Mikro-Expression',
  voice_anomaly: 'Stimm-Anomalie',
  gaze_shift: 'Gaze-Wechsel',
  posture_change: 'Körperhaltung',
  incongruence: 'Inkongruenz',
  suppression: 'Unterdrückung',
  baseline_deviation: 'Baseline-Abweichung',
  affect_leak: 'Affekt-Leakage',
  pause_cluster: 'Pausen-Cluster',
  breath_change: 'Atem-Muster',
}

export function InsightCard({ event, onDismiss }: InsightCardProps) {
  const config = SEVERITY_CONFIG[event.severity]

  return (
    <motion.div
      className={`bg-bg-elevated border ${config.border} rounded-xl p-4 relative`}
      style={{ boxShadow: `0 0 20px ${config.glow}` }}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      layout
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${config.badge}`}>
            {TYPE_LABELS[event.type] ?? event.type}
          </span>
          {event.auCodes?.map(au => (
            <span key={au} className="text-xs px-1.5 py-0.5 bg-bg-base rounded font-mono text-text-muted">
              {au}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono text-text-muted">
            {formatTime(event.sessionTime)}
          </span>
          {onDismiss && (
            <button
              onClick={() => onDismiss(event.id)}
              className="text-text-muted hover:text-text-secondary transition-colors"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Title */}
      <h4 className="text-sm font-semibold text-text-primary mb-1">{event.title}</h4>

      {/* Description */}
      <p className="text-xs text-text-secondary leading-relaxed mb-2">{event.description}</p>

      {/* Contextual interpretation */}
      <div className="border-t border-bg-border pt-2 mt-2">
        <p className="text-xs text-text-muted italic leading-relaxed">
          💡 {event.contextualInterpretation}
        </p>
      </div>

      {/* Channel chips */}
      {event.channels.length > 0 && (
        <div className="flex gap-1 mt-2">
          {event.channels.map(ch => (
            <span
              key={ch}
              className="text-xs px-1.5 py-0.5 bg-bg-base rounded text-text-muted uppercase tracking-wide"
            >
              {ch}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  )
}

interface InsightCardsProps {
  events: TimelineEvent[]
  maxVisible?: number
  onDismiss?: (id: string) => void
}

export function InsightCards({ events, maxVisible = 5, onDismiss }: InsightCardsProps) {
  const visible = events.slice(-maxVisible).reverse()

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-secondary uppercase tracking-widest font-medium">
          Insights
        </span>
        <span className="text-xs text-text-muted font-mono">{events.length} Events</span>
      </div>

      <AnimatePresence mode="popLayout">
        {visible.length === 0 ? (
          <motion.div
            className="text-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-sm text-text-muted">Noch keine Insights</p>
            <p className="text-xs text-text-muted mt-1">Starte eine Live-Analyse</p>
          </motion.div>
        ) : (
          visible.map(event => (
            <InsightCard key={event.id} event={event} onDismiss={onDismiss} />
          ))
        )}
      </AnimatePresence>
    </div>
  )
}

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${sec.toString().padStart(2, '0')}`
}
