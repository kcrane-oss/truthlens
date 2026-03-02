import { useState } from 'react'
import { motion } from 'framer-motion'

export default function Settings() {
  const [apiKey, setApiKey] = useState('')
  const [camera, setCamera] = useState('default')
  const [showKey, setShowKey] = useState(false)

  return (
    <motion.div
      className="p-6 max-w-2xl mx-auto space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div>
        <h1 className="text-xl font-bold text-text-primary">Einstellungen</h1>
        <p className="text-xs text-text-secondary mt-1">API Keys, Kamera, Präferenzen</p>
      </div>

      {/* API Key */}
      <section className="bg-bg-elevated border border-bg-border rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-text-primary">LLM API Key</h2>
        <div className="relative">
          <input
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            type={showKey ? 'text' : 'password'}
            placeholder="sk-... oder API Key eingeben"
            className="w-full bg-bg-base border border-bg-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/40 transition-colors pr-20"
          />
          <button
            onClick={() => setShowKey(!showKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-text-secondary transition-colors"
          >
            {showKey ? 'Verbergen' : 'Anzeigen'}
          </button>
        </div>
        <p className="text-xs text-text-muted">
          Wird lokal gespeichert. Für KI-gestützte Interpretationen (GPT-4 / Claude).
        </p>
      </section>

      {/* Camera selection */}
      <section className="bg-bg-elevated border border-bg-border rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-text-primary">Kamera</h2>
        <select
          value={camera}
          onChange={e => setCamera(e.target.value)}
          className="w-full bg-bg-base border border-bg-border rounded-xl px-4 py-3 text-sm text-text-primary focus:outline-none focus:border-primary/40 transition-colors"
        >
          <option value="default">Standard-Kamera</option>
        </select>
        <p className="text-xs text-text-muted">
          Für iOS: Die Frontkamera wird automatisch bevorzugt.
        </p>
      </section>

      {/* About */}
      <section className="bg-bg-elevated border border-bg-border rounded-xl p-5 space-y-2">
        <h2 className="text-sm font-semibold text-text-primary">TruthLens</h2>
        <p className="text-xs text-text-muted">Version 1.0.0 — Foundation Release</p>
        <p className="text-xs text-text-muted leading-relaxed">
          Multimodale Verhaltensanalyse basierend auf FACS (Ekman & Friesen, 1978),
          MediaPipe und wissenschaftlich fundierten Kongruenz-Metriken.
        </p>
        <div className="pt-2 border-t border-bg-border">
          <p className="text-xs text-accent">⚠️ Disclaimer</p>
          <p className="text-xs text-text-muted mt-1 leading-relaxed">
            TruthLens dient ausschließlich zur Forschung und persönlichen Awareness.
            Ergebnisse sind KEINE Beweise für Täuschung und dürfen nicht als solche verwendet werden.
          </p>
        </div>
      </section>

      <button className="w-full bg-primary text-bg-base font-semibold py-3 rounded-xl hover:bg-primary/90 transition-colors">
        Speichern
      </button>
    </motion.div>
  )
}
