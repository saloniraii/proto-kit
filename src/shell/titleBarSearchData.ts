/** Filter tabs — order matches Teams search UI. */
export const SEARCH_TABS = [
  { id: 'messages' as const, label: 'Messages' },
  { id: 'files' as const, label: 'Files' },
  { id: 'channels' as const, label: 'Channels' },
  { id: 'group_chats' as const, label: 'Group chats' },
  { id: 'meetings' as const, label: 'Meetings' },
  { id: 'images' as const, label: 'Images' },
]

export type SearchTabId = (typeof SEARCH_TABS)[number]['id']

export type MessageHit = {
  id: string
  from: string
  date: string
  snippet: string
  context?: string
  tabs: SearchTabId[]
}

/** Content aligned with PrimaryRail + MainStage prototype copy. */
export const MESSAGE_HITS: MessageHit[] = [
  {
    id: 'm1',
    from: 'Will',
    date: '3/22',
    snippet: 'Will: I added a tab at the top of this channel. Check it out!',
    context: 'MSFT > MSFT',
    tabs: ['messages', 'channels'],
  },
  {
    id: 'm2',
    from: 'Naomi (You)',
    date: '3/17',
    snippet: 'Naomi (You): I added a tab at the top of this channel. Check it out!',
    context: 'MSFT > MSFT',
    tabs: ['messages', 'channels'],
  },
  {
    id: 'm3',
    from: 'Marie Beaudouin',
    date: 'Today',
    snippet: 'Marie Beaudouin: Thank you for always being so positive! I pushed the latest numbers to Krystal.',
    context: 'Chat with Marie Beaudouin',
    tabs: ['messages', 'group_chats'],
  },
  {
    id: 'm4',
    from: 'You',
    date: 'Today',
    snippet: 'You: Great — I will review July_Promotion.xlsx after standup.',
    context: 'Chat with Marie Beaudouin',
    tabs: ['messages', 'files', 'group_chats'],
  },
  {
    id: 'm5',
    from: 'Emiliano Ceballos',
    date: 'Yesterday',
    snippet: 'Emiliano: shared July_Promotion.xlsx in Will, Kayo, Eric, +2',
    context: 'Will, Kayo, Eric, +2',
    tabs: ['messages', 'files', 'group_chats'],
  },
  {
    id: 'm6',
    from: 'Kayo Miwa',
    date: 'Yesterday',
    snippet: 'Kayo Miwa: Thanks for the quick turnaround on the deck!',
    context: 'Chat with Kayo Miwa',
    tabs: ['messages', 'group_chats'],
  },
]

export type AppHit = {
  id: string
  name: string
  description: string
  swatch: string
  letter: string
}

export const APP_HITS: AppHit[] = [
  {
    id: 'a1',
    name: 'Therefore™',
    description: 'Users receive and process Therefore™ Workflow notifications in Microsoft Teams',
    swatch: '#84cc16',
    letter: 'T',
  },
  {
    id: 'a2',
    name: 'The Economist',
    description: 'Independent journalism for independent thinkers',
    swatch: '#e11d48',
    letter: 'E',
  },
  {
    id: 'a3',
    name: 'Plumm',
    description: 'Take better care of your people',
    swatch: '#1e3a5f',
    letter: 'P',
  },
  {
    id: 'a4',
    name: 'Acefone',
    description: 'An integration built to refine communication and improve productivity.',
    swatch: '#2563eb',
    letter: 'A',
  },
  {
    id: 'a5',
    name: 'Breeio AI',
    description: 'Connect to your Breeio AI services via Microsoft Teams.',
    swatch: '#06b6d4',
    letter: 'B',
  },
]

export const CHANNEL_HITS = [
  { id: 'c1', name: 'General', team: 'Contoso', tabs: ['channels'] as SearchTabId[] },
  { id: 'c2', name: 'Design reviews', team: 'MSFT', tabs: ['channels'] as SearchTabId[] },
]

export const FILE_HITS = [
  {
    id: 'f1',
    name: 'July_Promotion.xlsx',
    meta: 'Excel · Shared in chat',
    tabs: ['files'] as SearchTabId[],
  },
  {
    id: 'f2',
    name: 'Q2_Deck.pptx',
    meta: 'PowerPoint · Teams files',
    tabs: ['files'] as SearchTabId[],
  },
]

export const MEETING_HITS = [
  {
    id: 'mt1',
    title: 'Weekly sync — Marketing',
    when: 'Tomorrow 10:00 AM',
    tabs: ['meetings'] as SearchTabId[],
  },
]

export const IMAGE_HITS = [
  { id: 'i1', title: 'whiteboard_export.png', meta: 'PNG · Files', tabs: ['images'] as SearchTabId[] },
]
