export interface ClaudeModel {
  id: string
  name: string
  tagline: string
}

export const MODELS: ClaudeModel[] = [
  { id: 'opus-4-8',  name: 'Claude Opus 4.8',    tagline: 'Most capable model, for complex work.' },
  { id: 'sonnet-5',  name: 'Claude Sonnet 5',    tagline: 'Balanced speed and intelligence.' },
  { id: 'haiku-4-5', name: 'Claude Haiku 4.5',   tagline: 'Fastest, for quick tasks.' },
  { id: 'fable-5',   name: 'Claude Fable 5',     tagline: 'Optimized for creative writing.' },
]
