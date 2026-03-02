# TruthLens 🔍

**Kontextbewusste multimodale Verhaltensanalyse**

TruthLens analysiert menschliches Verhalten in Echtzeit über mehrere Kanäle — Mikromimik, Stimme, Gestik, Vitalparameter — und interpretiert die Ergebnisse im individuellen Kontext der analysierten Person.

## Was TruthLens anders macht

Andere Tools messen Gesichtsausdrücke und labeln sie als "Lüge" oder "Wahrheit". Das ist unwissenschaftlich und gefährlich. 

TruthLens misst **Kongruenz** — stimmen die verschiedenen Kommunikationskanäle überein? Und interpretiert Abweichungen im **individuellen Kontext**: psychische Vorgeschichte, Beziehungsdynamik, kultureller Hintergrund, Situation.

## Architektur

```
┌─────────────────────────────────────────────────┐
│                 TruthLens App                    │
├─────────────┬─────────────┬─────────────────────┤
│  📸 Vision  │  🎤 Audio   │  📋 Context Engine  │
│  Pipeline   │  Pipeline   │                     │
│             │             │  • Situation Profile │
│  Face Mesh  │  Pitch/F0   │  • Psych. Kontext   │
│  FACS/AU    │  Pausen     │  • Beziehungsdyn.   │
│  Gaze Track │  Tremor     │  • Baseline Person  │
│  Pose Est.  │  Speed      │  • Kultureller BG   │
│  rPPG Vitals│  Stress     │  • Bekannte Trigger │
│  Pupillen   │  Patterns   │                     │
├─────────────┴─────────────┴─────────────────────┤
│           🧠 Analysis Engine (LLM)               │
│                                                   │
│  Forensischer Verhaltensanalyst mit Kontext-     │
│  bewusstsein. Interpretiert Rohdaten unter        │
│  Berücksichtigung aller bekannten Faktoren.      │
├───────────────────────────────────────────────────┤
│           📊 Output & Visualization              │
│                                                   │
│  • Kongruenz-Score (nicht "Lügen-Score")         │
│  • Zeitachse mit Markierungen                    │
│  • Kanal-Aufschlüsselung (Gesicht/Stimme/Körper)│
│  • Kontextuelle Erklärungen                      │
│  • Confidence Level                              │
│  • Empfehlungen für Nachfragen                   │
└───────────────────────────────────────────────────┘
```

## Context Engine — Das Herzstück

### Situations-Baukasten (vorgefertigte Profile)

| Kategorie | Beispiele | Was sich ändert |
|-----------|-----------|-----------------|
| **Beziehung** | Toxische Beziehung, Abhängigkeit, Machtgefälle | Unterwerfungsgesten ≠ Lüge, Vermeidung kann Schutz sein |
| **Psychisch** | PTSD, Depression, Angststörung, ADHS, Autismus | Blickvermeidung bei Autismus ≠ Täuschung |
| **Substanz** | Medikation, Entzug, Einfluss | Veränderte Baseline für Pupillen, Tremor, Sprache |
| **Kulturell** | Direkter/indirekter Kulturkreis | Blickkontakt-Normen, Gestik-Intensität |
| **Situativ** | Bewerbung, Verhör, Therapie, Verhandlung | Erwartbares Stresslevel, Performance-Modus |
| **Medizinisch** | Parkinson, Bell's Palsy, Botox | Eingeschränkte Mimik ≠ Emotionslosigkeit |
| **Beziehung z. Fragenden** | Partner, Chef, Therapeut, Fremder | Erwartbare Machtdynamik, Offenheit |

### Custom Context
Nutzer können eigene Kontexte beschreiben in natürlicher Sprache:
> "Person hat narzisstische Persönlichkeitsstörung, ist mein Ex-Partner, wir sprechen über Sorgerecht"

Das System adjustiert automatisch alle Schwellenwerte und Interpretationen.

## Analyse-Parameter

### Gesicht (Vision Pipeline)
- **Facial Action Units (AU)** — 46 einzelne Gesichtsmuskelbewegungen
  - AU1+2+4: Überraschung/Angst (Brauen heben + zusammenziehen)
  - AU6+12: Echtes Lächeln (Duchenne) vs. AU12 solo: Falsches Lächeln
  - AU15+17: Trauer/Verachtung (Mundwinkel + Kinn)
  - Mikro-AUs: < 500ms, oft Leaking von unterdrückten Emotionen
- **Timing** — Onset/Offset/Duration jeder Expression
- **Asymmetrie** — Einseitige Expressionen = oft kontrolliert/fake
- **Frequenz** — Wie oft wechselt der Ausdruck
- **Illustratoren vs. Manipulatoren** — Gestik die Sprache unterstützt vs. Selbstberührung

### Augen
- **Blickrichtung** — Visuell konstruiert vs. erinnert (NLP Eye Accessing Cues)
- **Blinzelrate** — Stress erhöht Frequenz
- **Pupillenerweiterung** — Kognitive Last, emotionale Erregung
- **Fixierungsdauer** — Starren (overcompensating) vs. Vermeidung

### Stimme (Audio Pipeline)
- **Fundamental Frequency (F0)** — Grundton steigt bei Stress
- **Jitter/Shimmer** — Stimminstabilität bei Nervosität
- **Sprechgeschwindigkeit** — Beschleunigung/Verlangsamung
- **Pausenmuster** — Vor Lügen oft längere Pausen oder gar keine
- **Filler-Wörter** — "Ähm", "Also" — kognitive Last
- **Response Latency** — Zeit bis zur Antwort

### Körper (Pose Pipeline)
- **Adaptoren** — Selbstberührungs-Gesten (Nase, Hals, Ohr)
- **Barrieren** — Verschränkte Arme, Objekte zwischen sich
- **Orientierung** — Zuwendung vs. Abwendung
- **Freeze-Response** — Plötzliche Bewegungsarmut
- **Fußbewegung** — Wippen, Richtung (fluchtbereit?)

### Vitals (rPPG + CV)
- **Herzfrequenz** — Remote via Gesichtsfarbe (rPPG)
- **Herzratenvariabilität** — Stress-Indikator
- **Atemfrequenz** — Brustkorbbewegung
- **Hautrötung** — Blood Perfusion Changes
- **Schwitzen** — Reflexionen auf der Haut (mit guter Kamera)

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Capacitor (iOS/Android)
- **UI**: Tailwind CSS + Radix UI + Framer Motion
- **Vision**: MediaPipe Face Mesh + Pose + Hands (on-device)
- **Audio**: Web Audio API + Custom DSP
- **rPPG**: Custom Implementation (Chrominance-based)
- **Analysis**: LLM API (Claude/GPT-4o/Gemini) mit forensischem Expertenprompt
- **Storage**: Local-first + Optional Cloud Sync
- **Thermal**: FLIR ONE SDK (V3, optional)

## Ethik & Legal

- Kein "Lügendetektor" — **Kongruenz-Analyse-Tool**
- Ergebnisse sind Hinweise, keine Beweise
- Informed Consent der analysierten Person empfohlen
- DSGVO-konform: Verarbeitung lokal, keine biometrischen Daten in der Cloud
- EU AI Act: Transparenzpflicht, kein Einsatz in verbotenen Kategorien
- Disclaimer in der App

## Roadmap

### V1 — Foundation
- [ ] Echtzeit Face Mesh + AU Detection
- [ ] Stimm-Analyse (Pitch, Pausen, Speed)
- [ ] Situations-Baukasten (10 vorgefertigte Profile)
- [ ] Custom Context (Freitext)
- [ ] Kongruenz-Score mit Zeitachse
- [ ] Basis-Visualisierung

### V2 — Enhanced
- [ ] rPPG (Herzfrequenz, Hautrötung)
- [ ] Pupillenanalyse
- [ ] Atemfrequenz
- [ ] Persönliche Baselines
- [ ] Session-Vergleich
- [ ] Report-Export (PDF)

### V3 — Pro
- [ ] FLIR Thermal Integration
- [ ] Multi-Kamera Support
- [ ] Echtzeit-Coaching ("Frag jetzt nach X")
- [ ] Team-Accounts (für Therapeuten, HR)
- [ ] API für Integration
- [ ] Forensische Report-Templates

---

*TruthLens — Nicht was jemand sagt, sondern wie.*
