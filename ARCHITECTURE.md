# TruthLens — Technische Architektur

## Überblick

```
truthlens/
├── src/
│   ├── app/                    # App Shell, Routing, Theme
│   ├── components/
│   │   ├── ui/                 # Design System (Radix + Custom)
│   │   ├── analysis/           # Analyse-Views
│   │   │   ├── LiveView.tsx        # Echtzeit-Kamera + Overlays
│   │   │   ├── Timeline.tsx        # Zeitachse mit Events
│   │   │   ├── ChannelBreakdown.tsx # Aufschlüsselung pro Kanal
│   │   │   ├── CongruenceGauge.tsx  # Haupt-Score-Anzeige
│   │   │   └── InsightCards.tsx     # Kontextuelle Erklärungen
│   │   ├── context/            # Context Engine UI
│   │   │   ├── SituationBuilder.tsx # Baukasten
│   │   │   ├── ProfileEditor.tsx    # Person-Profile
│   │   │   └── PresetLibrary.tsx    # Vorgefertigte Situationen
│   │   ├── session/            # Session Management
│   │   │   ├── SessionList.tsx
│   │   │   ├── SessionReplay.tsx
│   │   │   └── SessionCompare.tsx
│   │   └── reports/            # Reporting
│   │       ├── ReportBuilder.tsx
│   │       └── PDFExport.tsx
│   ├── pipelines/              # Analyse-Pipelines
│   │   ├── vision/
│   │   │   ├── FaceMeshPipeline.ts     # MediaPipe Face Mesh
│   │   │   ├── AUDetector.ts           # Facial Action Unit Mapping
│   │   │   ├── GazeTracker.ts          # Blickrichtung
│   │   │   ├── PupilAnalyzer.ts        # Pupillengröße
│   │   │   ├── PoseAnalyzer.ts         # Körperhaltung + Gestik
│   │   │   ├── rPPGProcessor.ts        # Remote Photoplethysmography
│   │   │   └── MicroExpressionDetector.ts # Timing-basierte Mikromimik
│   │   ├── audio/
│   │   │   ├── AudioPipeline.ts        # Web Audio API Setup
│   │   │   ├── PitchAnalyzer.ts        # F0 Extraction
│   │   │   ├── PauseDetector.ts        # Stille-Erkennung
│   │   │   ├── StressVoiceAnalyzer.ts  # Jitter/Shimmer/Tremor
│   │   │   └── SpeechRateTracker.ts    # Geschwindigkeit
│   │   └── fusion/
│   │       ├── DataFusion.ts           # Alle Kanäle zusammenführen
│   │       ├── AnomalyDetector.ts      # Inkongruenz-Erkennung
│   │       └── TemporalAligner.ts      # Zeitliche Synchronisation
│   ├── context/                # Context Engine
│   │   ├── ContextEngine.ts        # Hauptlogik
│   │   ├── presets/                 # Vorgefertigte Situationsprofile
│   │   │   ├── relationships.ts     # Toxisch, Abhängigkeit, etc.
│   │   │   ├── psychological.ts     # PTSD, Depression, etc.
│   │   │   ├── situational.ts       # Interview, Verhandlung, etc.
│   │   │   ├── cultural.ts          # Kulturelle Faktoren
│   │   │   ├── medical.ts           # Medizinische Bedingungen
│   │   │   └── substance.ts         # Substanzeinfluss
│   │   ├── BaselineManager.ts       # Persönliche Baselines
│   │   └── ContextPromptBuilder.ts  # LLM-Prompt aus Kontext generieren
│   ├── analysis/               # LLM Analysis Engine
│   │   ├── AnalysisEngine.ts       # Orchestrierung
│   │   ├── prompts/
│   │   │   ├── forensicProfiler.ts  # Haupt-Systemprompt
│   │   │   ├── microExpression.ts   # Spezialist Mikromimik
│   │   │   ├── voiceStress.ts       # Spezialist Stimme
│   │   │   └── bodyLanguage.ts      # Spezialist Körpersprache
│   │   ├── ModelRouter.ts          # Welches Modell für welche Analyse
│   │   └── StreamProcessor.ts      # Echtzeit-Streaming der Analyse
│   ├── storage/                # Datenhaltung
│   │   ├── SessionStore.ts         # IndexedDB für Sessions
│   │   ├── BaselineStore.ts        # Persönliche Baselines
│   │   └── ContextStore.ts         # Gespeicherte Kontexte
│   ├── hooks/                  # React Hooks
│   │   ├── useCamera.ts
│   │   ├── useMicrophone.ts
│   │   ├── useAnalysis.ts
│   │   ├── useCongruenceScore.ts
│   │   ├── useTimeline.ts
│   │   └── useContext.ts
│   └── types/                  # TypeScript Types
│       ├── analysis.ts
│       ├── context.ts
│       ├── pipeline.ts
│       └── session.ts
├── public/
│   ├── models/                 # MediaPipe WASM Models
│   └── workers/                # Web Workers für Pipeline
├── capacitor.config.ts
├── vite.config.ts
└── package.json
```

## Datenfluss

```
Camera Frame (30fps)          Microphone (continuous)
      │                              │
      ▼                              ▼
┌──────────────┐            ┌──────────────┐
│ Vision Worker│            │ Audio Worker  │
│              │            │              │
│ Face Mesh    │            │ Pitch (F0)   │
│ → 468 Points │            │ Pause Det.   │
│ → AU Values  │            │ Jitter       │
│ → Gaze Vec   │            │ Speed        │
│ Pose Est.    │            │ Stress Score │
│ → Body Key   │            └──────┬───────┘
│ rPPG         │                   │
│ → HR / HRV   │                   │
└──────┬───────┘                   │
       │                           │
       ▼                           ▼
┌─────────────────────────────────────┐
│          Data Fusion Layer          │
│                                     │
│  Temporal Alignment (sync streams)  │
│  Anomaly Detection (cross-channel)  │
│  Feature Extraction (key moments)   │
│  Windowed Aggregation (5s/30s/5m)   │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      Context-Aware LLM Analysis     │
│                                     │
│  Context Profile (situation, psych, │
│  relationship, baseline, cultural)  │
│         +                           │
│  Fused Data (AU timeseries, voice   │
│  metrics, body pose, vitals)        │
│         =                           │
│  Contextual Interpretation          │
│  Congruence Score                   │
│  Insight Explanations               │
│  Confidence Level                   │
│  Follow-up Recommendations          │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│          UI Presentation            │
│                                     │
│  Live Overlay (AU highlights)       │
│  Congruence Gauge (real-time)       │
│  Timeline (scrollable events)       │
│  Channel Cards (face/voice/body)    │
│  Insight Bubbles (explanations)     │
└─────────────────────────────────────┘
```

## Context Prompt Builder — Beispiel

Input vom User:
```
Situation: "Gespräch mit Ex-Partner über Sorgerecht"
Bekannt: [Narzisstische PS, Toxische Beziehung]
Custom: "Person neigt zu Gaslighting, wird bei Konfrontation charmant"
```

Generierter System-Prompt (vereinfacht):
```
Du bist ein forensischer Verhaltensanalyst mit Spezialisierung auf 
interpersonelle Manipulation.

KONTEXT:
- Gesprächstyp: Hochkonflikt-Familienrecht (Sorgerecht)
- Bekannte Dynamik: Toxische Beziehung mit narzisstischer Persönlichkeitsstörung
- Erwartbare Muster: 
  • Charm Offensive bei Konfrontation (nicht als "ehrlich" werten)
  • Duping Delight (AU6+12 nach erfolgreicher Manipulation)
  • DARVO-Pattern (Deny, Attack, Reverse Victim and Offender)
  • Kontrollierter Affekt mit strategischer Emotionalität

KALIBRIERUNG:
- Echtes Lächeln (Duchenne) in diesem Kontext: skeptisch bewerten
  (kann instrumentell sein bei NPD)
- Tränen: nicht automatisch als Authentizitäts-Marker werten
- Ruhige Stimme: kann Kontrolle statt Ehrlichkeit bedeuten
- Augenkontakt: Bei NPD oft strategisch eingesetzt, nicht Vertrauensmarker

ANALYSEFOKUS:
- Timing von Emotionswechseln (zu schnell = kontrolliert)
- Asymmetrie in Gesichtsausdrücken
- Inkongruenz Stimme ↔ Gesicht ↔ Inhalt
- Mikromimiken beim Erwähnen des Kindes (echte Sorge vs. Besitzanspruch)
```

## Design Principles

1. **Local-First** — Alle Analyse on-device, keine Biometrie in der Cloud
2. **Context is King** — Jede Metrik wird nur im Kontext interpretiert
3. **Multimodal > Unimodal** — Einzelne Kanäle täuschen, die Summe selten
4. **Kongruenz statt Wahrheit** — Wir messen Übereinstimmung, nicht "Lüge"
5. **Transparent** — Das System erklärt WARUM es zu einem Ergebnis kommt
6. **Lernend** — Persönliche Baselines verbessern Accuracy über Zeit
