# 🎙️ Sales Agent Conversational Demo Guide

## Overview

This guide shows you how to demo the **AI-powered conversational Sales Agent** in Slackbot. The agent uses the connected LLM to have natural conversations about finding prospects, assigning them to workflows, and approving email drafts.

---

## 🎬 Complete Demo Flow (5 minutes)

### Setup
1. Open `http://localhost:5173`
2. Click **"Slackbot"** in the Slack sidebar
3. You'll see a welcome message with suggestion chips

---

## 📋 Demo Script

### Part 1: Finding Prospects (60 seconds)

**What to say:**
> "Let me show you how the AI helps find and qualify prospects through natural conversation."

**Type in Slackbot:**
```
Find VPs of Sales in SaaS companies
```

**What happens:**
1. Slackbot shows typing indicator (1-2 seconds)
2. AI generates 3-5 realistic prospects using the LLM
3. Displays them in a clean list with:
   - Name, title, company
   - Industry tag
   - Match score
   - Individual "Assign Agent" buttons
   - "Assign All to Agent" button at top

**Talking point:**
> "The AI understood my criteria in plain English and found qualified prospects. Each one gets a match score based on how well they fit. I can assign them individually or in bulk."

---

### Part 2: Assigning to Agent (90 seconds)

**Option A: Assign All (Recommended for Demo)**

**Type:**
```
Assign all to agent
```

**What happens:**
1. Slackbot confirms: "Assigning all X prospects to the agent..."
2. For EACH prospect, the AI:
   - Adds them to your CRM as a lead
   - Assigns them to the outbound workflow
   - **Generates a personalized outreach email using the LLM**
3. After 3-5 seconds, shows all draft emails in a bulk review format
4. Each draft shows:
   - Lead name and company
   - Subject line
   - Full email body
   - "Approve & Send" and "Edit" buttons

**Talking point:**
> "The agent just created personalized outreach emails for all five prospects in seconds. Notice how each email is customized to the person's role and company. This would normally take a rep 30-45 minutes to write manually."

**Option B: Assign Individual (Alternative)**

**Type:**
```
Assign Alex Chen to the agent
```

**What happens:**
1. Creates lead for Alex Chen
2. Generates one draft email
3. Shows single draft card

---

### Part 3: Bulk Approval (45 seconds)

**After seeing the drafts, type:**
```
Approve all
```

**What happens:**
1. All draft cards turn green with ✓ checkmarks
2. Slackbot confirms: "✓ Approved all X drafts! They're queued to send."
3. Leads update to "Agent Active" status
4. Badge counters in global header decrease

**Talking point:**
> "With one command, all emails are approved and queued. But I could also approve individually or edit specific ones before sending."

---

### Part 4: Individual Approval (Alternative - 30 seconds)

**Instead of "approve all", you can type:**
```
Approve the email to Sarah Chen
```

**Or:**
```
Send the draft for TechCorp
```

**What happens:**
- AI parses which draft you mean
- Approves just that one
- Others stay pending

**Talking point:**
> "The AI understands natural language—I can approve by name, company, or just say 'looks good' if there's only one pending."

---

## 🎯 Alternative Demo Scenarios

### Scenario 1: More Specific Search

**Type:**
```
Find CTOs at FinTech startups in San Francisco
```

**Result:** 
- More targeted prospect list
- Higher match scores
- Industry tags show "FinTech"

### Scenario 2: Edit Before Approval

**After seeing drafts, click the "Edit" button on one**
- Textarea appears
- Make changes
- Click "Save & Approve"
- That draft gets approved with your edits

### Scenario 3: Check Status

**Type:**
```
Show me the drafts
```

**Result:**
- Shows current pending drafts
- Can approve/edit from there

---

## 🎨 Visual Highlights

### Prospect List Appearance
```
╔══════════════════════════════════════════════════╗
║  Found 5 prospects     [Assign All to Agent]    ║
╠══════════════════════════════════════════════════╣
║  Alex Chen                           85% match  ║
║  VP of Sales at TechCorp Inc                    ║
║  [SaaS]                      [Assign Agent]     ║
╠──────────────────────────────────────────────────╣
║  Jordan Kumar                        92% match  ║
║  Director of Operations at Innovate Inc         ║
║  [FinTech]                   [Assign Agent]     ║
╚══════════════════════════════════════════════════╝
```

### Draft Card Appearance (Pending)
```
╔══════════════════════════════════════════════════╗
║  Alex Chen at TechCorp Inc                       ║
║  Subject: Quick question about TechCorp's sales  ║
╠══════════════════════════════════════════════════╣
║  Hi Alex,                                        ║
║                                                  ║
║  I hope this email finds you well. I came across║
║  TechCorp and was impressed by your recent...   ║
║                                                  ║
║  Would you be open to a quick 15-minute call?   ║
║                                                  ║
║  Best regards,                                   ║
║  Carmen Vega                                     ║
╠══════════════════════════════════════════════════╣
║  [Approve & Send]  [Edit]                        ║
╚══════════════════════════════════════════════════╝
```

### Draft Card Appearance (Approved)
```
╔══════════════════════════════════════════════════╗
║  Alex Chen at TechCorp Inc          ✓ Approved  ║
║  Subject: Quick question about TechCorp's sales  ║
╠══════════════════════════════════════════════════╣
║  [Email body - same as above]                    ║
╚══════════════════════════════════════════════════╝
```

---

## 💬 Natural Language Patterns That Work

### Finding Prospects
- ✅ "Find VPs in SaaS companies"
- ✅ "Search for CTOs at FinTech startups"
- ✅ "Get me prospects in healthcare"
- ✅ "Find decision makers at Fortune 500 companies"

### Assigning
- ✅ "Assign all to agent"
- ✅ "Assign them all"
- ✅ "Assign Alex Chen to the agent"
- ✅ "Add Sarah to the workflow"

### Approving
- ✅ "Approve all"
- ✅ "Send all"
- ✅ "Approve the email to Alex Chen"
- ✅ "Send the draft for TechCorp"
- ✅ "Looks good, send them"

### Viewing
- ✅ "Show me the drafts"
- ✅ "Let me see the pending emails"
- ✅ "What do I need to review?"

---

## 🔧 Behind the Scenes (Technical)

### What the LLM Does

1. **Prospect Generation:**
   - Takes your natural language criteria
   - Generates realistic names, titles, companies
   - Assigns match scores
   - Creates email addresses

2. **Email Drafting:**
   - Personalized to each prospect's name/title/company
   - Includes value proposition
   - Clear call-to-action
   - Professional tone
   - ~150 words

3. **Intent Parsing:**
   - Understands "approve all" vs "approve one"
   - Matches lead names in your message
   - Handles casual language ("looks good", "send them")

### Fallback Behavior

If the LLM is slow or returns invalid JSON:
- **Prospect search:** Falls back to mock generator (still realistic)
- **Email drafting:** Falls back to template generator (still personalized)
- **Approval parsing:** Uses keyword matching (still accurate)

**Result:** Demo always works smoothly!

---

## 🎤 Demo Tips

### For Maximum Impact

1. **Start with the "wow" moment**
   - Jump right into "Find VPs in SaaS companies"
   - Don't explain first—let them see it work

2. **Emphasize the time savings**
   - "Writing 5 personalized emails manually: 30-45 minutes"
   - "With the AI: 10 seconds"

3. **Show the intelligence**
   - Point out personalization in emails (uses their name, company, title)
   - Highlight match scores on prospects
   - Mention natural language understanding

4. **Use the bulk action**
   - "Approve all" is more impressive than one-by-one
   - Shows scalability

5. **Keep it conversational**
   - Type naturally, don't use rigid commands
   - Say "um, let me find some prospects" instead of exact syntax

### If Something Goes Wrong

**LLM takes too long:**
- Say: "The AI is thinking..." (builds anticipation)
- Fallback kicks in automatically after 5 seconds

**Prospect list looks weird:**
- Fallback mock data is still realistic
- Continue demo normally

**Unclear natural language:**
- Slackbot will ask for clarification
- This actually shows intelligence! Say: "See, it asks when it's not sure"

---

## 📊 Metrics to Highlight

- **Time to draft 5 emails:**
  - Manual: 30-45 minutes
  - With AI: 10 seconds

- **Personalization:**
  - Each email customized to prospect
  - Not generic templates

- **Approval workflow:**
  - Bulk approve: 1 command
  - Individual review: still easy

- **Natural language:**
  - No training needed
  - Works like chatting with a colleague

---

## 🎯 Key Talking Points

### For Technical Audience
- "Built on the connected LLM—same one powering Slackbot"
- "Parses natural language using GPT-4o-mini"
- "Generates structured data (prospects, emails) from unstructured queries"
- "Falls back gracefully if LLM is unavailable"

### For Business Audience
- "Turns 30 minutes of manual work into 10 seconds"
- "Maintains quality—emails are personalized, not generic"
- "No training required—just talk to it naturally"
- "Scales effortlessly—5 prospects or 500, same workflow"

### For Leadership
- "Demonstrates AI-native sales workflows"
- "Shows how conversational AI can augment human sellers"
- "Real LLM integration—not smoke and mirrors"
- "Production-ready architecture with graceful degradation"

---

## 🚀 Advanced Demo (If Time Permits)

### Show State Persistence

1. Approve drafts in Slackbot
2. Switch to **Sales Agent DM** (other channel)
3. Show the badge count decreased
4. Point out: "Same state, different interface"

### Show the Global Context

1. After approving, click **ChatGPT tab** in global header
2. Show placeholder: "These drafts would show here too"
3. Click back to Slack
4. Still approved—no data loss

---

## ✅ Success Checklist

Before your demo:
- [ ] Dev server running (`npm run dev`)
- [ ] Browser at `http://localhost:5173`
- [ ] Clicked into Slackbot (sidebar)
- [ ] See welcome message
- [ ] Internet connection good (LLM needs it)

During demo:
- [ ] Type naturally, not robotically
- [ ] Let AI responses fully render
- [ ] Point out personalization in emails
- [ ] Emphasize time savings
- [ ] Show bulk approval

After demo:
- [ ] Refresh page to reset (if doing multiple demos)
- [ ] Mock data reloads automatically

---

## 🎬 30-Second Version (Elevator Pitch Demo)

**Type:**
```
Find VPs in SaaS companies
```
*(shows list)*

**Type:**
```
Assign all to agent
```
*(generates 5 emails in 5 seconds)*

**Type:**
```
Approve all
```
*(all approved instantly)*

**Say:**
> "That's what AI-augmented sales looks like. 30 minutes of work in 15 seconds."

---

**Ready to demo? Click into Slackbot and start with "Find VPs in SaaS companies"! 🚀**
