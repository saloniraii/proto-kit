export interface SlashCommand {
  name: string
  description: string
}

export const SLASH_COMMANDS: SlashCommand[] = [
  { name: '/summarize', description: 'Summarize the current conversation.' },
  { name: '/explain',   description: 'Explain a concept in plain language.' },
  { name: '/refactor',  description: 'Refactor the code you paste next.' },
  { name: '/translate', description: 'Translate the next block of text.' },
  { name: '/tone',      description: 'Rewrite the next message in a chosen tone.' },
  { name: '/plan',      description: 'Turn a goal into a numbered plan.' },
]
