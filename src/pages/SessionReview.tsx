import { motion } from 'framer-motion'
import { Timeline } from '../components/analysis/Timeline'
import { InsightCards } from '../components/analysis/InsightCards'
import { CongruenceGauge } from '../components/analysis/CongruenceGauge'

export default function SessionReview() {
  return (
    <motion.div
      className="p-6 max-w-2xl mx-auto space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div>
        <h1 className="text-xl font-bold text-text-primary">Session Review</h1>
        <p className="text-xs text-text-secondary mt-1">Vergangene Analysen einsehen</p>
      </div>

      {/* Empty state */}
      <div className="bg-bg-elevated border border-bg-border rounded-2xl p-12 text-center">
        <div className="w-16 h-16 rounded-full border-2 border-bg-border flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">📊</span>
        </div>
        <p className="text-sm text-text-secondary">Keine Sessions gespeichert</p>
        <p className="text-xs text-text-muted mt-2">
          Starte eine Live-Analyse und speichere sie für spätere Auswertung
        </p>
      </div>

      {/* Demo: static preview */}
      <div className="opacity-30 pointer-events-none space-y-4">
        <div className="flex items-center justify-center">
          <CongruenceGauge score={72} confidence={85} size="md" label="Ø Kongruenz" />
        </div>
        <Timeline events={[]} duration={120000} currentTime={60000} />
        <InsightCards events={[]} />
      </div>
    </motion.div>
  )
}
