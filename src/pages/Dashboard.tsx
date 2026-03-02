import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Play, Activity, Clock, TrendingUp } from 'lucide-react'

const STATS = [
  { label: 'Sessions', value: '0', icon: Activity, color: 'text-primary' },
  { label: 'Analysiert', value: '0h', icon: Clock, color: 'text-accent' },
  { label: 'Ø Kongruenz', value: '—', icon: TrendingUp, color: 'text-warning' },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

export default function Dashboard() {
  const nav = useNavigate()

  return (
    <motion.div
      className="p-6 max-w-2xl mx-auto space-y-8"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">TruthLens</h1>
        <p className="text-sm text-text-secondary mt-1">
          Kontextbewusste multimodale Verhaltensanalyse
        </p>
      </motion.div>

      {/* Quick Start */}
      <motion.div variants={item}>
        <button
          onClick={() => nav('/live')}
          className="w-full bg-primary/10 border border-primary/30 rounded-2xl p-6 text-left hover:bg-primary/15 hover:border-primary/50 transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <Play className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text-primary">Live-Analyse starten</h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Kamera + Mikrofon aktivieren und Echtzeit-Analyse beginnen
              </p>
            </div>
          </div>
        </button>
      </motion.div>

      {/* Stats */}
      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        {STATS.map(stat => (
          <div
            key={stat.label}
            className="bg-bg-elevated border border-bg-border rounded-xl p-4"
          >
            <stat.icon className={`w-4 h-4 ${stat.color} mb-2`} />
            <div className="text-xl font-bold font-mono text-text-primary">{stat.value}</div>
            <div className="text-xs text-text-muted mt-0.5">{stat.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Recent sessions placeholder */}
      <motion.div variants={item} className="space-y-3">
        <h2 className="text-xs text-text-secondary uppercase tracking-widest font-medium">
          Letzte Sessions
        </h2>
        <div className="bg-bg-elevated border border-bg-border rounded-xl p-6 text-center">
          <p className="text-sm text-text-muted">Noch keine Sessions</p>
          <p className="text-xs text-text-muted mt-1">
            Starte deine erste Analyse oben
          </p>
        </div>
      </motion.div>

      {/* Info banner */}
      <motion.div
        variants={item}
        className="bg-accent/5 border border-accent/20 rounded-xl p-4"
      >
        <p className="text-xs text-accent font-medium mb-1">🔬 Wissenschaftlicher Ansatz</p>
        <p className="text-xs text-text-muted leading-relaxed">
          TruthLens analysiert Kongruenz zwischen Kommunikationskanälen — nicht Wahrheit oder Lüge.
          Ergebnisse sind immer im individuellen Kontext zu interpretieren.
        </p>
      </motion.div>
    </motion.div>
  )
}
