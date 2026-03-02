import { motion } from 'framer-motion'

interface CongruenceGaugeProps {
  score: number       // 0 - 100
  confidence?: number // 0 - 100
  size?: 'sm' | 'md' | 'lg'
  label?: string
  showValue?: boolean
}

const SIZE_MAP = {
  sm: { radius: 36, stroke: 6, fontSize: 'text-lg', labelSize: 'text-xs' },
  md: { radius: 54, stroke: 8, fontSize: 'text-2xl', labelSize: 'text-xs' },
  lg: { radius: 80, stroke: 10, fontSize: 'text-4xl', labelSize: 'text-sm' },
}

function getColor(score: number): { primary: string; glow: string; label: string } {
  if (score >= 75) return { primary: '#00d4aa', glow: 'rgba(0,212,170,0.4)', label: 'Kongruent' }
  if (score >= 50) return { primary: '#f59e0b', glow: 'rgba(245,158,11,0.4)', label: 'Gemischt' }
  return { primary: '#ef4444', glow: 'rgba(239,68,68,0.4)', label: 'Inkongruent' }
}

export function CongruenceGauge({
  score,
  confidence = 100,
  size = 'md',
  label,
  showValue = true,
}: CongruenceGaugeProps) {
  const { radius, stroke, fontSize, labelSize } = SIZE_MAP[size]
  const color = getColor(score)
  const svgSize = (radius + stroke) * 2 + 4
  const cx = svgSize / 2
  const cy = svgSize / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - score / 100)
  const confidenceOffset = circumference * (1 - confidence / 100)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="#1e1e2e"
            strokeWidth={stroke}
          />

          {/* Confidence ring (outer, dimmer) */}
          <motion.circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={color.primary}
            strokeWidth={stroke * 0.4}
            strokeDasharray={circumference}
            strokeDashoffset={confidenceOffset}
            strokeLinecap="round"
            opacity={0.25}
            animate={{ strokeDashoffset: confidenceOffset }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />

          {/* Main score arc */}
          <motion.circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={color.primary}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            filter={`drop-shadow(0 0 6px ${color.primary})`}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </svg>

        {/* Center value */}
        {showValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
            <motion.span
              className={`font-mono font-bold ${fontSize} leading-none`}
              style={{ color: color.primary }}
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              {Math.round(score)}
            </motion.span>
            <span className={`${labelSize} text-text-muted font-medium tracking-widest uppercase mt-1`}>
              {color.label}
            </span>
          </div>
        )}
      </div>

      {label && (
        <span className="text-xs text-text-secondary tracking-wider uppercase font-medium">
          {label}
        </span>
      )}
    </div>
  )
}
