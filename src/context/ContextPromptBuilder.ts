import type { ContextProfile } from '../types/context'
import type { AnalysisParameters } from './ContextEngine'

export class ContextPromptBuilder {
  buildSystemPrompt(profile: ContextProfile, params: AnalysisParameters): string {
    const sections: string[] = []

    sections.push(this.buildSubjectSection(profile))
    sections.push(this.buildSituationSection(profile))
    sections.push(this.buildReliabilityWarnings(params))
    sections.push(this.buildInterpretationGuidelines(params))
    sections.push(this.buildOutputFormat())

    if (profile.customOverride) {
      sections.push(`## CUSTOM CONTEXT\n${profile.customOverride}`)
    }

    if (profile.systemPromptAdditions) {
      sections.push(`## ADDITIONAL INSTRUCTIONS\n${profile.systemPromptAdditions}`)
    }

    return sections.join('\n\n---\n\n')
  }

  private buildSubjectSection(profile: ContextProfile): string {
    const s = profile.subject
    const lines = ['## SUBJECT PROFILE']

    if (s.name) lines.push(`**Name/Bezeichnung:** ${s.name}`)
    if (s.age) lines.push(`**Alter:** ${s.age}`)
    if (s.gender) lines.push(`**Geschlecht:** ${s.gender}`)

    if (s.presets.length > 0) {
      lines.push('\n**Psychologische/Verhaltens-Kontexte:**')
      s.presets.forEach(p => {
        lines.push(`- ${p.label}: ${p.description}`)
      })
    }

    if (s.notes) {
      lines.push(`\n**Notizen:**\n${s.notes}`)
    }

    if (s.customContext) {
      lines.push(`\n**Zusätzlicher Kontext:**\n${s.customContext}`)
    }

    return lines.join('\n')
  }

  private buildSituationSection(profile: ContextProfile): string {
    const lines = ['## SITUATIVER KONTEXT']

    if (profile.situation.length > 0) {
      lines.push('**Situation:**')
      profile.situation.forEach(p => {
        lines.push(`- **${p.label}**: ${p.description}`)
        p.interpretationHints.forEach(h => lines.push(`  → ${h}`))
      })
    }

    if (profile.cultural.length > 0) {
      lines.push('\n**Kultureller Hintergrund:**')
      profile.cultural.forEach(p => {
        lines.push(`- **${p.label}**: ${p.description}`)
        p.interpretationHints.forEach(h => lines.push(`  → ${h}`))
      })
    }

    if (profile.medical.length > 0) {
      lines.push('\n**Medizinische Kontexte:**')
      profile.medical.forEach(p => {
        lines.push(`- **${p.label}**: ${p.description}`)
        p.interpretationHints.forEach(h => lines.push(`  → ${h}`))
      })
    }

    if (profile.substance.length > 0) {
      lines.push('\n**Substanz-Kontexte:**')
      profile.substance.forEach(p => {
        lines.push(`- **${p.label}**: ${p.description}`)
        p.interpretationHints.forEach(h => lines.push(`  → ${h}`))
      })
    }

    return lines.join('\n')
  }

  private buildReliabilityWarnings(params: AnalysisParameters): string {
    const lines = ['## ZUVERLÄSSIGKEITSHINWEISE']

    lines.push(`**Gesamtzuverlässigkeit:** ${params.reliability.overall}%`)
    lines.push(`**Gesichtskanal:** ${params.reliability.faceChannel}% | **Stimme:** ${params.reliability.voiceChannel}% | **Körper:** ${params.reliability.bodyChannel}%`)

    if (params.reliability.warnings.length > 0) {
      lines.push('\n**⚠️ KRITISCHE WARNUNGEN:**')
      params.reliability.warnings.forEach(w => lines.push(`- ${w}`))
    }

    if (params.suppressionFactors.length > 0) {
      lines.push('\n**Supprimierte Signale (kontextuell erwartet, NICHT als Anomalie werten):**')
      const unique = [...new Set(params.suppressionFactors)]
      unique.forEach(f => lines.push(`- ${f}`))
    }

    return lines.join('\n')
  }

  private buildInterpretationGuidelines(params: AnalysisParameters): string {
    const lines = ['## INTERPRETATIONSRICHTLINIEN']

    if (params.interpretationHints.length > 0) {
      lines.push('Beachte folgende kontextspezifische Hinweise:')
      const unique = [...new Set(params.interpretationHints)]
      unique.forEach(h => lines.push(`- ${h}`))
    }

    if (params.amplificationFactors.length > 0) {
      lines.push('\n**Verstärkte Signalrelevanz:**')
      const unique = [...new Set(params.amplificationFactors)]
      unique.forEach(f => lines.push(`- ${f}`))
    }

    return lines.join('\n')
  }

  private buildOutputFormat(): string {
    return `## OUTPUT FORMAT
Antworte in strukturiertem JSON:
\`\`\`json
{
  "congruenceScore": 0-100,
  "confidence": 0-100,
  "dominantAUs": ["AU4", "AU15"],
  "detectedEmotions": [
    { "emotion": "Trauer", "probability": 0.7, "channel": "face", "contextNote": "Im Kontext der Depression erwartet" }
  ],
  "incongruences": [
    { "channel1": "voice", "channel2": "face", "description": "...", "significance": "low|medium|high" }
  ],
  "insights": [
    { "title": "...", "description": "...", "auCodes": ["AU4"], "contextualInterpretation": "..." }
  ],
  "flags": [],
  "summary": "...",
  "contextualInterpretation": "..."
}
\`\`\``
  }
}
