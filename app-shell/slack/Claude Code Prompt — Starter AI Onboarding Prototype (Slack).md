# Claude Code Prompt — Starter AI Onboarding Clickable Prototype (Slack)

## Overview

Build a clickable, interactive prototype simulating the **Starter AI Onboarding** experience for Slack CRM. The prototype should run entirely inside a Slack workspace using a Slack bot. It simulates a conversational onboarding flow driven by Slackbot (the AI assistant), guiding a new user through three branching paths.  
The goal is a realistic, click-through demo — not production code. Use hardcoded/mocked data wherever it simplifies the build. The prototype must feel conversational and demonstrate clear business value at each step.  
\---

## Tech Stack

* **Platform:** Slack (bot running in a DM with the user)  
* **Framework:** Slack Bolt for JavaScript (Node.js) or Python — your choice  
* **Interactivity:** Slack Block Kit (buttons, sections, input blocks)  
* **Data:** All hardcoded/mocked — no real CRM API calls required  
* **State:** In-memory state machine per user session is sufficient

\---

## Prototype Flow

### STEP 1 — Welcome Screen

When the user opens a DM with the bot (or types any message to start), the bot sends a welcome message:  
**Bot message:**  
"👋 Hi \[User's first name\]\! I'm your AI assistant. I've already gotten you started — I created you as your first Lead in Salesforce CRM.  
**\[Lead Card Preview\]** Name: \[User's Name\] | Company: \[Company\] | Status: New  
What would you like to do next?"  
**Display 3 interactive buttons (Slack Block Kit action buttons):**

* \[1\] Tell me about your business  
* \[2\] Build your pipeline  
* \[3\] Research your Accounts

**Implementation notes:**

* Use actions block with 3 buttons  
* Hardcode a sample Lead record card using a section block with fields  
* Capture the user's Slack display name to personalize the greeting

\---

### STEP 2A — Path: "Tell Me About Your Business"

**Triggered by:** User clicks button \[1\] Tell me about your business  
**Goal:** Simulate a short conversational discovery sequence to learn about the user's business.  
**Flow (use sequential bot messages \+ input prompts):**

* Bot asks: *"What industry are you in?"*  
* Show 4–5 quick-reply buttons: FinTech | SaaS | Healthcare | Retail | Other  
* After selection, bot asks: *"How many employees does your company have?"*  
* Show buttons: 1–10 | 11–50 | 51–200 | 200+  
* After selection, bot asks: *"Who is your ideal customer? (ICP)"*  
* Show buttons: SMB | Mid-Market | Enterprise | Consumers  
* After all 3 answers, bot sends a **Business Summary card:**

"Here's what I learned about your business:

* **Industry:** \[Selected\]  
* **Team size:** \[Selected\]  
* **ICP:** \[Selected\]

Based on this, I recommend: ✅ Customizing your sales stages for \[Industry\] best practices ✅ Setting up a \[ICP\]-focused Lead scoring model ✅ Enabling AI-powered email templates for faster outreach  
Ready to build your pipeline?"

* Show button: \[→ Build My Pipeline\] (routes to Step 2B)

**Implementation notes:**

* Use replace\_original: true to update messages in place as the conversation progresses  
* Hardcode 2–3 industry-specific recommendation strings (e.g., FinTech → "compliance-friendly sales stages"; SaaS → "trial conversion pipeline")

\---

### STEP 2B — Path: "Build Your Pipeline"

**Triggered by:** User clicks button \[2\] Build your pipeline OR the CTA from Step 2A  
**Goal:** Guide the user to create/import Leads and introduce the Sales Tracker.  
**Flow:**

* Bot sends:

"Great\! One of the core benefits of Salesforce CRM is having all your leads in one place. How would you like to get started?"  
Show 3 buttons:

* \[Low\] Use the sample Lead I created for you  
* \[Medium\] Create a new Lead right now  
* \[High\] Upload a CSV of Leads

**If user selects \[Low\] — Sample Lead:**

* Bot responds:

"Perfect — I've added your sample Lead to your Sales Tracker. Here's your pipeline:"  
Display a **mocked Sales Tracker** using Slack Block Kit:

* Use a formatted table-style section showing 3–5 hardcoded leads with columns: Name | Company | Stage | Next Step  
* Example: "Alex Rivera | Acme Corp | Contacted | Send proposal"  
* Bot says:

"This is your Sales Tracker — your home base for managing deals. You can move leads through stages, log activities, and get AI suggestions right here. Would you like a quick guided tour?"  
Buttons: \[Yes, show me around\] | \[No, I'm good\]

* If "Yes": simulate a 3-step guided tour using sequential bot messages with \[Next →\] buttons:  
* Step 1: "This is the pipeline view — each column is a stage in your sales process."  
* Step 2: "Click any lead to see details, log a call, or send an email."  
* Step 3: "AI will surface recommended next actions automatically. You're all set\! 🎉"

**If user selects \[Medium\] — Create a new Lead:**

* Bot sends a form-style prompt:

"Let's create your first Lead. What's their name?"

* Use a plain text input block or sequential button/text prompts  
* Collect: Full Name → Company → Email → Stage (New / Contacted / Qualified)  
* After collection, display a Lead Card confirmation and route to the Sales Tracker view above.

**If user selects \[High\] — Upload CSV:**

* Bot responds:

"You can drag and drop your CSV file right here in Slack. I'll import it automatically."

* Simulate a file upload prompt  
* After a short delay (or a \[Simulate Upload\] button), show a success message:

"✅ 12 leads imported successfully\! Here's a preview of your pipeline:"

* Display the mocked Sales Tracker with 5 rows

**Implementation notes:**

* All Sales Tracker data is hardcoded/mocked  
* Use Slack section blocks with fields for the pipeline table view  
* The guided tour uses replace\_original: true to step through screens

\---

### STEP 3B — Path: "Research Your Accounts"

**Triggered by:** User clicks button \[3\] Research your Accounts  
**Goal:** Show AI-powered Account research and an Account Brief as the key value moment.  
**Flow:**

* Bot sends:

"Let's get your target accounts set up. How would you like to start?"  
Show 3 buttons:

* \[Low\] Create a sample Account for my company  
* \[Medium\] Tell me about a specific Account  
* \[High\] Upload a CSV of Accounts

**If user selects \[Low\] — Sample Account:**

* Bot responds:

"Done\! I've created an Account for your company. Here's a quick summary of your top target accounts based on your profile:"  
Display a mocked Account list (3 accounts):

* Acme Corp | FinTech | $2M ARR potential | 3 key contacts  
* Globex Inc | SaaS | $1.5M ARR potential | 2 key contacts  
* Initech | Healthcare | $800K ARR potential | 5 key contacts  
* Bot says:

"Want me to generate a full Account Brief for Acme Corp? I'll research their business, identify decision-makers, and surface talking points for your first meeting."  
Button: \[Yes, generate Account Brief\]

* After click, bot shows a loading message: *"Researching Acme Corp… 🔍"* (can use a short setTimeout or just the next message)  
* Bot displays a formatted **Account Brief** using Block Kit sections:

**📋 Account Brief — Acme Corp**  
**Company Overview** Acme Corp is a Series B FinTech company with \~200 employees focused on B2B payments infrastructure. HQ: San Francisco, CA.  
**Why They're a Good Fit**

* Matches your ICP (FinTech, Mid-Market)  
* Currently using a competitor CRM (HubSpot)  
* Recent funding round suggests growth investment ahead

**Key Decision Makers**

* Jane Smith — VP of Sales (LinkedIn: ...)  
* Marcus Lee — CTO

**Recommended Talking Points**

* "We can migrate your HubSpot data in under 48 hours"  
* "Our FinTech sales stage templates are built for compliance-heavy deals"

**Suggested Next Step:** Send intro email to Jane Smith

* Bot asks:

"I found key contacts at Acme Corp. Should I draft an outreach email for Jane Smith?"  
Buttons: \[Yes, draft the email\] | \[Not yet\]

* If "Yes":

"Here's a draft outreach email:  
Subject: Modernize Acme Corp's sales process with Salesforce CRM  
Hi Jane, I noticed Acme Corp is scaling fast following your recent Series B — congrats\! I'd love to show you how Salesforce Starter can help your team close deals faster with less manual work...  
\[Send Email\] \[Edit Draft\] \[Save for Later\]"  
(Buttons are mocked — clicking "Send Email" shows a success toast/message)  
**If user selects \[Medium\] — Conversational Account creation:**

* Bot asks for: Company Name → Industry → Website → \# Employees  
* After collection, display a Lead Card and route to Account Brief offer (step 3 above)

**If user selects \[High\] — CSV Upload:**

* Same pattern as Build Your Pipeline CSV path — simulate upload, show success \+ Account list

**Implementation notes:**

* All Account Brief content is hardcoded  
* Use divider blocks between sections of the Account Brief for readability  
* "Send Email" button can just show a confirmation message: "✅ Email sent to \!"

\---

## General Implementation Guidelines

### State Management

* Track each user's current onboarding step in a simple in-memory object keyed by Slack user\_id  
* State fields needed: currentStep, selectedPath, businessProfile (industry, size, ICP), leadsCreated, accountsCreated

### Block Kit Patterns to Use

* **Welcome / info messages:** section with mrkdwn text  
* **Record cards (Lead, Account):** section with fields (2-column layout)  
* **Action buttons:** actions block with button elements  
* **Progress/tour steps:** Replace original message using respond() with replace\_original: true  
* **Dividers:** Use divider blocks between major sections  
* **Confirmation toasts:** Ephemeral messages via chat.postEphemeral or inline confirmation text

### Hardcoded Sample Data

Use the following mock data throughout the prototype:  
**Sample Leads:** | Name | Company | Stage | Next Step | |------|---------|-------|-----------| | Alex Rivera | Acme Corp | Contacted | Send proposal | | Priya Nair | Globex Inc | New | Intro call | | James Wu | Initech | Qualified | Demo scheduled | | Maria Santos | Umbrella Ltd | Contacted | Follow up | | David Kim | Cyberdyne | New | Research |  
**Sample Accounts:** (as listed in Step 3B above)  
**Sample Lead Card (user as Lead):**

* Name: \[Slack Display Name\]  
* Company: \[user's company if available, else "Your Company"\]  
* Status: New  
* Created: Today

### Error Handling

* If a button action times out (\>3 seconds), re-send the last prompt  
* Keep all responses ephemeral or in the DM — no channel posts

### File Structure

/src  
  index.js           \# App entry point, Bolt setup  
  handlers/  
    welcome.js       \# Step 1 — Welcome flow  
    business.js      \# Step 2A — Tell me about your business  
    pipeline.js      \# Step 2B — Build your pipeline  
    accounts.js      \# Step 3B — Research your accounts  
  data/  
    mockData.js      \# All hardcoded leads, accounts, briefs  
  utils/  
    blocks.js        \# Reusable Block Kit builder functions  
    state.js         \# In-memory session state manager  
\---

## Prototype Success Criteria

The prototype is done when a demo user can:

* ✅ See the Welcome message with Lead Card on first open  
* ✅ Click any of the 3 paths and get a coherent conversational response  
* ✅ Complete at least one full path end-to-end (recommend: "Build your pipeline → Low LoE → Guided Tour")  
* ✅ See the Account Brief in the "Research your Accounts" path  
* ✅ Experience the email draft offer and see a mocked sent confirmation

The entire demo should be completable in under 3 minutes.  
