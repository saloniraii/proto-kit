## AI Sales Agent Multi-Platform Simulation - Architecture Guide

This document describes the modular, state-driven architecture for demonstrating an AI Sales Agent experience across Slack, ChatGPT, and LinkedIn platforms.

---

## 🏗️ Architecture Overview

### Core Principle: **Single Source of Truth**
All platforms (Slack, ChatGPT, LinkedIn) read from and mutate the **same centralized state**. Switching platforms preserves all data — leads, drafts, approvals, and settings.

```
┌─────────────────────────────────────────────────────┐
│          Global Platform Header (Fixed)             │
│  [Slack] [ChatGPT] [LinkedIn]  🔥 2 urgent 📝 3 pending │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│         SalesAgentContext (State Manager)           │
│  • Leads  • Drafts  • Workflows  • Settings         │
└─────────────────────────────────────────────────────┘
           ↓              ↓              ↓
    ┌──────────┐   ┌──────────┐   ┌──────────┐
    │  Slack   │   │ ChatGPT  │   │ LinkedIn │
    │ Platform │   │ Platform │   │ Platform │
    └──────────┘   └──────────┘   └──────────┘
```

---

## 📁 File Structure

```
src/
├── types/
│   └── sales-agent.ts              # TypeScript types for all entities
│
├── contexts/
│   └── SalesAgentContext.tsx       # Centralized state management
│
├── components/
│   ├── platform-header/            # Global header with platform tabs
│   │   ├── platform-header.tsx
│   │   └── platform-header.module.css
│   │
│   ├── platforms/                  # Platform-specific views
│   │   ├── SlackPlatform.tsx       # Slack UI wrapper
│   │   ├── ChatGPTPlatform.tsx     # ChatGPT UI wrapper
│   │   └── LinkedInPlatform.tsx    # LinkedIn UI wrapper
│   │
│   └── sales-agent-dm/             # Slack Sales Agent DM components
│       ├── sales-agent-dm-view.tsx
│       ├── daily-batch-notification.tsx
│       └── urgent-reply-notification.tsx
│
└── App.tsx                         # Root component with provider
```

---

## 🎯 Core Data Structures

### Lead
```typescript
{
  id: string;
  name: string;
  company: string;
  status: 'unassigned' | 'agent_active' | 'waiting_approval' | 'paused' | 'replied';
  owner: string;
  assignedAgent?: string;  // Workflow ID
  lastActivity?: string;
  nextStep?: string;
}
```

### EmailDraft
```typescript
{
  id: string;
  leadId: string;
  type: 'initial_batch' | 'nudge' | 'urgent_reply';
  subject: string;
  body: string;
  status: 'pending' | 'approved' | 'edited' | 'sent';
  urgency: 'normal' | 'urgent';
  metadata?: {
    replyToMessageId?: string;
    leadReplyPreview?: string;  // For urgent replies
  };
}
```

### DailyBatch
```typescript
{
  id: string;
  date: string;  // YYYY-MM-DD
  draftIds: string[];
  status: 'pending' | 'partially_approved' | 'fully_approved';
}
```

---

## 🔧 State Management API

### Hook: `useSalesAgent()`

Access centralized state and actions from any component:

```typescript
const {
  // Data
  leads,
  drafts,
  workflows,
  settings,

  // Lead Actions
  addLead,
  updateLead,
  updateLeadStatus,
  assignAgentToLead,

  // Draft Actions
  addDraft,
  updateDraft,
  approveDraft,
  editDraft,
  sendDraft,

  // Queries
  getPendingDrafts,
  getUrgentDrafts,
  getTodaysBatch,

  // Platform
  currentPlatform,
  switchPlatform,
} = useSalesAgent();
```

---

## 🎨 Platform Implementations

### 1. Slack Platform

**Entry Point:** `SlackPlatform.tsx`

**Features:**
- **Sales Agent DM** (`sales-agent-dm-view.tsx`)
  - Daily batch notification with "Review Today's Batch (X Drafts)" button
  - Urgent reply notifications with expandable preview
  - Inline edit + approve buttons
  
- **Slackbot Conversational AI** (existing)
  - Find prospects → Returns interactive list with [Assign Agent] buttons
  - "Assign agent to [Lead]" → Updates state + triggers mock draft
  - Proactive style recommendations after edits

**Layout:**
```
┌─────────────────────────────────────────────┐
│  Slack Sidebar     │  DM Feed / Channels    │
│                    │  ┌──────────────────┐  │
│  # Channels        │  │ Daily Batch      │  │
│  # general         │  │ [Review 3 Drafts]│  │
│  # sales           │  └──────────────────┘  │
│                    │  ┌──────────────────┐  │
│  DMs               │  │ 🔥 Jennifer Park │  │
│  @ Sales Agent  📬 │  │ [Expand Draft]   │  │
│  @ Slackbot        │  └──────────────────┘  │
└─────────────────────────────────────────────┘
```

### 2. ChatGPT Platform

**Entry Point:** `ChatGPTPlatform.tsx` (placeholder)

**Planned Features:**
- Standard ChatGPT UI (sidebar + chat container + input)
- Conversational workflow: *"Show me my urgent approvals"*
- Markdown tables for lead lists
- Interactive widgets/buttons in chat stream for approvals
- GPT Actions for batch operations

**Example Interaction:**
```
User: Show me today's batch

ChatGPT: Here are today's 3 pending drafts:

| Lead          | Company      | Type  | Urgency |
|---------------|--------------|-------|---------|
| Michael Torres| Innovate Sol | Nudge | Normal  |
| Jennifer Park | Global Ent   | Reply | Urgent  |

[Approve All] [Review Individually]
```

### 3. LinkedIn Platform

**Entry Point:** `LinkedInPlatform.tsx` (wireframe placeholder)

**Planned Features:**
- LinkedIn Recruiter/Messaging inbox wireframe
- Inline message thread showing automated nudge
- Inline approve/edit controls within LinkedIn UI chrome

---

## 🔄 Data Flow Example

### Scenario: Approving an Urgent Draft

**In Slack:**
1. User sees urgent notification in Sales Agent DM
2. Clicks [Expand & Review Draft]
3. Edits email body
4. Clicks [Approve & Send]

**Behind the Scenes:**
```typescript
// 1. Edit action updates state
editDraft(draftId, newBody);  // status: 'edited'

// 2. Approve action
approveDraft(draftId);  // status: 'approved'

// 3. Send action
sendDraft(draftId);  // status: 'sent'

// 4. Lead state updates
updateLead(leadId, {
  status: 'agent_active',
  nextStep: 'Waiting for reply',
  lastActivity: 'Just now'
});
```

**Now Switch to ChatGPT:**
- User switches platform via global header
- State is preserved
- ChatGPT can query: *"What did I just approve?"*
- Response shows the **same draft** as sent

---

## 🚀 Getting Started

### 1. Run the App
```bash
npm run dev
```
Navigate to `http://localhost:5173`

### 2. Test Multi-Platform Flow

**Step 1:** Start in Slack
- Click **Sales Agent** DM in sidebar
- See daily batch notification
- Click urgent reply notification
- Approve a draft

**Step 2:** Switch to ChatGPT (header)
- Verify pending count decreased
- (Placeholder view - full implementation pending)

**Step 3:** Switch to LinkedIn (header)
- (Wireframe placeholder)

### 3. Check State Persistence
Open browser DevTools console:
```javascript
// Access React state (with React DevTools)
// Look for SalesAgentProvider context value
```

---

## ✅ Implementation Status

| Component | Status | Notes |
|-----------|--------|-------|
| Core Types | ✅ Complete | `sales-agent.ts` |
| State Context | ✅ Complete | `SalesAgentContext.tsx` |
| Platform Header | ✅ Complete | Global header with tabs |
| Slack Platform | ⚠️ Partial | Base structure + DM view done |
| - Sales Agent DM | ⚠️ Partial | Notifications shown, batch modal TODO |
| - Slackbot AI | ⏸️ Pending | Needs conversational workflow integration |
| ChatGPT Platform | 📋 Placeholder | UI shell only |
| LinkedIn Platform | 📋 Placeholder | Wireframe only |

---

## 🎯 Next Steps for Full Implementation

### High Priority
1. **Slack Batch Modal**
   - Create modal component for cycling through drafts
   - Add edit/approve controls
   - Track batch progress

2. **Slackbot Conversational Flows**
   - "Find prospects" → Interactive lead list
   - "Assign agent to X" → State mutation + draft generation
   - Proactive recommendations after edits

3. **ChatGPT Platform**
   - Build ChatGPT UI shell (sidebar, chat, input)
   - Implement conversational queries
   - Add interactive widgets for approvals

### Medium Priority
4. **LinkedIn Wireframe**
   - Create recognizable LinkedIn UI chrome
   - Show message thread with inline nudge
   - Add approve/edit controls

5. **Enhanced State**
   - Add activity log
   - Track edit history
   - Implement proactive recommendation logic

### Low Priority
6. **Polish**
   - Animations for platform transitions
   - Loading states
   - Error boundaries
   - Toast notifications

---

## 🧪 Testing Checklist

- [ ] Approve draft in Slack → verify `drafts` array updates
- [ ] Switch to ChatGPT → verify pending count matches
- [ ] Assign agent in Slackbot → verify lead status changes
- [ ] Edit draft → verify `editedAt` timestamp updates
- [ ] Send draft → verify lead `nextStep` updates
- [ ] Check Today's Batch → verify date-based filtering
- [ ] Test with multiple leads → verify state isolation
- [ ] Refresh page → verify state resets (no persistence layer yet)

---

## 📝 Design Decisions

### Why Context over Redux/Zustand?
- Simpler for demo purposes
- No external dependencies
- Easy to understand for non-experts
- Can migrate to Zustand later if needed

### Why Separate Platform Components?
- Easier to reason about
- Each platform can have unique logic
- No monolithic if/else chains
- Easier to hand off to specialists

### Why Mock Engine?
- No backend needed for demos
- Predictable state transitions
- Easy to script scenarios
- Fast to iterate

---

## 🤝 Contributing

When adding features:
1. **Add types first** (`types/sales-agent.ts`)
2. **Update context** (`contexts/SalesAgentContext.tsx`)
3. **Create platform component** (`components/platforms/`)
4. **Test across all platforms** (switch and verify state)

---

## 📚 Additional Resources

- [React Context API](https://react.dev/reference/react/useContext)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Slack Block Kit](https://api.slack.com/block-kit)
- [ChatGPT Plugins](https://platform.openai.com/docs/plugins)
