# AI Sales Agent Multi-Platform Demo - Quick Start

## 🚀 Getting Started

### 1. Start the Development Server
```bash
cd app-shell/slack
npm run dev
```

### 2. Open in Browser
Navigate to: `http://localhost:5173`

---

## 🎮 What You'll See

### Global Header (Top of Page)
```
⚡ AI Sales Agent Demo    [💬 Slack] [🤖 ChatGPT] [💼 LinkedIn]    🔥 1 urgent  📝 2 pending
```
- **Platform tabs** - Switch between views (state persists!)
- **Live badges** - Shows urgent and pending draft counts

### Slack View (Default)
The full Slack UI with:
- **Sales Agent DM** in sidebar (with badge)
- **Daily batch notification**
- **Urgent reply notifications**
- All existing Slack features (channels, @mentions, user profiles, etc.)

---

## 🎯 Interactive Demo Flow

### Scenario 1: Review Urgent Reply

1. **Click "Sales Agent"** in Slack sidebar
2. **See urgent notification** (red box):
   ```
   🔥 Urgent: Jennifer Park replied
   "Hi Carmen, I saw your email and I'm actually interested..."
   [Expand & Review Draft]
   ```
3. **Click "Expand & Review Draft"**
4. **Edit the email** in the textarea
5. **Click "Approve & Send"**
6. **Result**: Draft status changes, lead gets updated

### Scenario 2: Platform Persistence

1. **Approve a draft** in Slack (see above)
2. **Switch to ChatGPT** (click tab in header)
3. **Notice**: Badge count decreased (draft no longer pending)
4. **Switch back to Slack**
5. **See**: Approved draft is gone from feed (state persisted!)

### Scenario 3: Browse Leads (via Salesforce objects)

1. In Slack, click **"my-lead-escalations"** channel (Salesforce section)
2. See the my-lead-escalations channel view
3. Click **@Carmen Vega** (or any username in a message)
4. User profile panel slides in from right

---

## 📊 Current Data

### Mock Leads (4 total)
| Name | Company | Status | Notes |
|------|---------|--------|-------|
| Sarah Chen | TechCorp Inc | Agent Active | In workflow |
| Michael Torres | Innovate Solutions | Waiting Approval | Has pending draft |
| Jennifer Park | Global Enterprises | Replied | **Urgent draft ready** |
| David Martinez | StartupCo | Unassigned | New lead |

### Mock Drafts (2 total)
1. **Michael Torres** - Nudge (normal priority)
   - Subject: "Quick follow-up on our conversation"
   - Status: Pending

2. **Jennifer Park** - Urgent Reply (high priority)
   - Subject: "Re: Interested in learning more"
   - Status: Pending
   - **Has expandable preview in Sales Agent DM**

---

## 🔧 State Management

### All actions update centralized state:

**Try these in browser DevTools console:**
```javascript
// (After installing React DevTools extension)

// 1. Find SalesAgentProvider context
// 2. Inspect context.value to see:

{
  leads: [...],           // Array of 4 leads
  drafts: [...],          // Array of 2 drafts
  currentPlatform: "slack",
  getPendingDrafts: fn,   // Query functions
  approveDraft: fn,       // Action functions
  // ... 20+ more methods
}
```

---

## 🎨 Platform Views

### Slack Platform (Primary - 60% Complete)
- ✅ Full Slack UI chrome
- ✅ Sales Agent DM with notifications
- ✅ Urgent reply expand/collapse
- ✅ Inline edit + approve
- ⏸️ Batch modal (TODO)
- ⏸️ Slackbot AI workflows (TODO)

### ChatGPT Platform (Placeholder)
- 📋 Concept screen only
- Shows what ChatGPT view would look like
- Full implementation pending

### LinkedIn Platform (Placeholder)
- 📋 Wireframe only
- Shows what LinkedIn view would look like
- Full implementation pending

---

## 🐛 Troubleshooting

### Port 5173 already in use
```bash
# Kill existing process
lsof -ti:5173 | xargs kill -9

# Or use different port
npm run dev -- --port 3000
```

### TypeScript errors
```bash
# Make sure dependencies are installed
npm install

# Clear cache and restart
rm -rf node_modules/.vite
npm run dev
```

### "Context not found" error
Make sure you're using hooks inside the provider:
```typescript
// ✅ Correct
<SalesAgentProvider>
  <Component /> // Can use useSalesAgent() here
</SalesAgentProvider>

// ❌ Wrong
<Component /> // Cannot use useSalesAgent() here
<SalesAgentProvider>
```

### State not updating
Check that you're calling actions (not mutating state directly):
```typescript
// ✅ Correct
approveDraft(draftId);

// ❌ Wrong
drafts[0].status = 'approved';
```

---

## 📝 Key Files to Know

| File | Purpose |
|------|---------|
| `src/App.tsx` | Root - renders platform based on tab |
| `src/contexts/SalesAgentContext.tsx` | **The brain** - all state + logic |
| `src/types/sales-agent.ts` | TypeScript definitions |
| `src/components/platform-header/` | Global header tabs |
| `src/components/platforms/SlackPlatform.tsx` | Slack wrapper |
| `src/components/sales-agent-dm/` | Sales Agent DM components |

---

## 🎓 Understanding the Architecture

### Request Flow
```
1. User clicks [Approve & Send] button
   ↓
2. Component calls: approveDraft(draftId)
   ↓
3. Context updates state: 
   - drafts array (status: pending → approved)
   - lead.nextStep
   ↓
4. React re-renders components
   ↓
5. User sees: notification disappears, badge count decreases
```

### Platform Switch Flow
```
1. User clicks [ChatGPT] tab in header
   ↓
2. Component calls: switchPlatform('chatgpt')
   ↓
3. Context updates: currentPlatform = 'chatgpt'
   ↓
4. App.tsx renders: <ChatGPTPlatform />
   ↓
5. State persists: leads, drafts unchanged
```

---

## 🚧 What's Next?

See `IMPLEMENTATION_SUMMARY.md` for:
- Complete feature roadmap
- Implementation guides for pending features
- Code examples for batch modal, ChatGPT platform, etc.

See `SALES_AGENT_ARCHITECTURE.md` for:
- Detailed architecture diagrams
- Data structure deep-dives
- Contributing guidelines

---

## ✨ Demo Tips for Leadership

### Best Features to Highlight

1. **Seamless Platform Switching**
   - Approve draft in Slack
   - Switch to ChatGPT tab
   - Show state persisted (count decreased)

2. **Real-Time Updates**
   - Show urgent notification badge
   - Approve draft
   - Watch badge count decrease instantly

3. **Inline Editing**
   - Expand urgent draft
   - Edit email body
   - Approve without leaving Slack

4. **Future Vision**
   - Click ChatGPT/LinkedIn tabs
   - Explain how same state powers all platforms
   - Show placeholders as "coming soon"

### Talking Points

> "This demonstrates our unified AI Sales Agent that works across all platforms your team already uses. Whether they're in Slack, ChatGPT, or LinkedIn, they have the same powerful automation and never lose context when switching."

> "The architecture ensures data integrity - approve a draft anywhere, it's approved everywhere. No sync issues, no data loss."

> "Built with React and TypeScript for type safety and maintainability. The modular design means we can ship Slack first, then progressively enhance ChatGPT and LinkedIn."

---

## 📞 Support

Questions? Check the documentation:
- `SALES_AGENT_ARCHITECTURE.md` - Deep technical details
- `IMPLEMENTATION_SUMMARY.md` - Build status + roadmap
- `SLACKBOT_LLM.md` - LLM integration docs

Or inspect the code:
- All components have inline comments
- State management is in one file: `SalesAgentContext.tsx`
- Types are self-documenting: `sales-agent.ts`

---

**Happy Demo-ing! 🎉**
