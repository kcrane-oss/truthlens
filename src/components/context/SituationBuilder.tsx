import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SituationPreset, PresetCategory } from '../../types/context'
import { relationshipPresets } from '../../context/presets/relationships'
import { psychologicalPresets } from '../../context/presets/psychological'
import { situationalPresets } from '../../context/presets/situational'
import { culturalPresets } from '../../context/presets/cultural'
import { medicalPresets } from '../../context/presets/medical'
import { substancePresets } from '../../context/presets/substance'

const ALL_PRESETS: Record<PresetCategory, SituationPreset[]> = {
  relationship: relationshipPresets,
  psychological: psychologicalPresets,
  situational: situationalPresets,
  cultural: culturalPresets,
  medical: medicalPresets,
  substance: substancePresets,
}

const CATEGORY_LABELS: Record<PresetCategory, string> = {
  relationship: 'Beziehung',
  psychological: 'Psychologisch',
  situational: 'Situation',
  cultural: 'Kulturell',
  medical: 'Medizinisch',
  substance: 'Substanzen',
}

interface SituationBuilderProps {
  selected: SituationPreset[]
  onChange: (presets: SituationPreset[]) => void
  customContext?: string
  onCustomContextChange?: (text: string) => void
}

export function SituationBuilder({
  selected,
  onChange,
  customContext = '',
  onCustomContextChange,
}: SituationBuilderProps) {
  const [activeCategory, setActiveCategory] = useState<PresetCategory>('situational')

  const toggle = (preset: SituationPreset) => {
    const isSelected = selected.some(s => s.id === preset.id)
    if (isSelected) {
      onChange(selected.filter(s => s.id !== preset.id))
    } else {
      onChange([...selected, preset])
    }
  }

  const isSelected = (preset: SituationPreset) => selected.some(s => s.id === preset.id)

  return (
    <div className="space-y-4">
      {/* Selected chips */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <AnimatePresence mode="popLayout">
            {selected.map(preset => (
              <motion.button
                key={preset.id}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/30 rounded-full text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                onClick={() => toggle(preset)}
                layout
              >
                <span>{preset.icon}</span>
                <span>{preset.label}</span>
                <span className="text-primary/60 ml-0.5">×</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CATEGORY_LABELS) as PresetCategory[]).map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeCategory === cat
                ? 'bg-primary/20 text-primary border border-primary/40'
                : 'bg-bg-elevated text-text-secondary border border-bg-border hover:border-primary/20'
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Preset grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          className="grid gap-2"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {ALL_PRESETS[activeCategory].map(preset => {
            const active = isSelected(preset)
            return (
              <motion.button
                key={preset.id}
                onClick={() => toggle(preset)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-all ${
                  active
                    ? 'bg-primary/10 border-primary/40 text-text-primary'
                    : 'bg-bg-elevated border-bg-border text-text-secondary hover:border-primary/20 hover:bg-bg-elevated/80'
                }`}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{preset.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-text-primary">{preset.label}</span>
                      {active && (
                        <motion.span
                          className="w-1.5 h-1.5 rounded-full bg-primary"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        />
                      )}
                    </div>
                    <p className="text-xs text-text-muted mt-0.5 leading-tight line-clamp-2">
                      {preset.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </motion.div>
      </AnimatePresence>

      {/* Custom context */}
      {onCustomContextChange && (
        <div className="space-y-2">
          <label className="text-xs text-text-secondary uppercase tracking-widest font-medium">
            Zusätzlicher Kontext
          </label>
          <textarea
            value={customContext}
            onChange={e => onCustomContextChange(e.target.value)}
            placeholder="Weitere relevante Informationen zur Person oder Situation..."
            className="w-full bg-bg-elevated border border-bg-border rounded-xl p-3 text-sm text-text-primary placeholder:text-text-muted resize-none focus:outline-none focus:border-primary/40 transition-colors"
            rows={4}
          />
        </div>
      )}
    </div>
  )
}
