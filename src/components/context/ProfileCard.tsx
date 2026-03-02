import type { ContextProfile } from '../../types/context'

interface ProfileCardProps {
  profile: ContextProfile
  onEdit?: () => void
  compact?: boolean
}

export function ProfileCard({ profile, onEdit, compact = false }: ProfileCardProps) {
  const allPresets = [
    ...profile.situation,
    ...profile.cultural,
    ...profile.medical,
    ...profile.substance,
    ...(profile.subject.presets || []),
  ]

  return (
    <div className="bg-bg-elevated border border-bg-border rounded-xl p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">{profile.name}</h3>
          {profile.subject.name && (
            <p className="text-xs text-text-muted mt-0.5">
              {profile.subject.name}
              {profile.subject.age ? `, ${profile.subject.age} J.` : ''}
            </p>
          )}
        </div>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-xs text-text-secondary hover:text-primary transition-colors px-2 py-1 rounded border border-bg-border hover:border-primary/30"
          >
            Bearbeiten
          </button>
        )}
      </div>

      {/* Preset chips */}
      {allPresets.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {allPresets.map(preset => (
            <span
              key={preset.id}
              className="flex items-center gap-1 text-xs px-2 py-0.5 bg-bg-base rounded-full text-text-secondary border border-bg-border"
            >
              <span className="text-xs">{preset.icon}</span>
              {compact ? '' : preset.label}
            </span>
          ))}
        </div>
      )}

      {/* Custom context preview */}
      {!compact && profile.subject.customContext && (
        <p className="text-xs text-text-muted italic line-clamp-2">
          {profile.subject.customContext}
        </p>
      )}

      {/* Updated time */}
      <p className="text-xs text-text-muted">
        Aktualisiert: {new Date(profile.updatedAt).toLocaleDateString('de-DE')}
      </p>
    </div>
  )
}
