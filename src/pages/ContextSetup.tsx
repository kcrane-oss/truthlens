import { useState } from 'react'
import { motion } from 'framer-motion'
import { SituationBuilder } from '../components/context/SituationBuilder'
import type { SituationPreset, ContextProfile } from '../types/context'

function generateId() {
  return Math.random().toString(36).slice(2, 10)
}

interface ContextSetupProps {
  onSave?: (profile: ContextProfile) => void
}

export default function ContextSetup({ onSave }: ContextSetupProps) {
  const [name, setName] = useState('')
  const [subjectName, setSubjectName] = useState('')
  const [subjectAge, setSubjectAge] = useState('')
  const [notes, setNotes] = useState('')
  const [selected, setSelected] = useState<SituationPreset[]>([])
  const [customContext, setCustomContext] = useState('')

  const handleSave = () => {
    const profile: ContextProfile = {
      id: generateId(),
      name: name || `Profil ${new Date().toLocaleDateString('de-DE')}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      subject: {
        name: subjectName || undefined,
        age: subjectAge ? parseInt(subjectAge) : undefined,
        notes,
        presets: selected.filter(s => s.category === 'psychological' || s.category === 'relationship'),
        customContext,
      },
      situation: selected.filter(s => s.category === 'situational'),
      cultural: selected.filter(s => s.category === 'cultural'),
      medical: selected.filter(s => s.category === 'medical'),
      substance: selected.filter(s => s.category === 'substance'),
      customOverride: customContext,
    }

    onSave?.(profile)
  }

  return (
    <motion.div
      className="p-6 max-w-2xl mx-auto space-y-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div>
        <h1 className="text-xl font-bold text-text-primary">Kontext-Setup</h1>
        <p className="text-xs text-text-secondary mt-1">
          Definiere den Analyse-Kontext für präzisere Interpretationen
        </p>
      </div>

      {/* Profile name */}
      <div className="space-y-2">
        <label className="text-xs text-text-secondary uppercase tracking-widest">Profil-Name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="z.B. Session vom 01.03.2026"
          className="w-full bg-bg-elevated border border-bg-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/40 transition-colors"
        />
      </div>

      {/* Subject info */}
      <div className="space-y-3">
        <h2 className="text-xs text-text-secondary uppercase tracking-widest font-medium">Person (optional)</h2>
        <div className="grid grid-cols-2 gap-3">
          <input
            value={subjectName}
            onChange={e => setSubjectName(e.target.value)}
            placeholder="Bezeichnung/Kürzel"
            className="bg-bg-elevated border border-bg-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/40 transition-colors"
          />
          <input
            value={subjectAge}
            onChange={e => setSubjectAge(e.target.value)}
            placeholder="Alter (optional)"
            type="number"
            className="bg-bg-elevated border border-bg-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/40 transition-colors"
          />
        </div>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Beobachtungen, Hintergrundinfos..."
          className="w-full bg-bg-elevated border border-bg-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/40 transition-colors resize-none"
          rows={3}
        />
      </div>

      {/* Situation builder */}
      <div className="space-y-3">
        <h2 className="text-xs text-text-secondary uppercase tracking-widest font-medium">Kontext-Presets</h2>
        <SituationBuilder
          selected={selected}
          onChange={setSelected}
          customContext={customContext}
          onCustomContextChange={setCustomContext}
        />
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        className="w-full bg-primary text-bg-base font-semibold py-3 rounded-xl hover:bg-primary/90 transition-colors"
      >
        Profil speichern
      </button>
    </motion.div>
  )
}
