# Maestro Prototype — Quick Start

## ⚠️ Prerequisites Required

This prototype uses **real Slack UI components** (React + Vite), so you need Node.js installed to run the dev server.

### Install Node.js (if not already installed)

**Option 1 — Using Homebrew** (recommended for Mac):
```bash
brew install node
```

**Option 2 — Download from nodejs.org**:
Visit https://nodejs.org/ and download the LTS version

**Verify installation**:
```bash
node --version
npm --version
```

---

## 🚀 Running the Prototype

Once Node.js is installed:

```bash
cd /Users/hflamenco/projects/email-marketing-prototype/proto-kit/app-shell/slack
npm install
npm run dev
```

Then open in your browser:
**http://localhost:5173/maestro.html**

---

## 🎯 What You'll See

### Full Slack UI
- **Top navigation** — workspace switcher, search, Maestro button
- **Left sidebar** — channels, DMs (Maestro will be active)
- **Tab rail** — Home, DMs, Activity, etc.
- **Main conversation area** — Maestro chat interface

### The Maestro Flow

1. **Conversational Entry**
   - Bot greets: "Hi! I'm Maestro..."
   - Type a message like "I want to create an email campaign"
   - Press Enter

2. **Form Appears**
   - Goal/Objective (textarea)
   - Tone (dropdown: Professional, Friendly, Urgent, Casual)
   - Audience (dropdown with contact counts)
   - Layout (visual thumbnails: Single Column, Two Column, Hero Image)

3. **Generate Email**
   - Fill all fields + select layout
   - Click "Generate Email"

4. **Preview & Approval**
   - Email preview appears in Slack-styled card
   - "Send Test" button
   - "Approve & Send" button (green)

---

## 🎨 Why Real Slack Components?

This prototype uses:
- Authentic Slack **design tokens** (`--dt_*`)
- Real Slack **React components** (BotMessage, UserMessage, Client wrapper)
- Slack's **Dark Aubergine theme**
- Actual **top nav, sidebar, and tab rail**

This ensures the UX feels exactly like Slack, not a mockup.

---

## 🔧 Troubleshooting

### "npm: command not found"
Node.js is not installed. See Prerequisites above.

### Port 5173 already in use
Another Vite server is running. Either:
- Stop the other server
- Or the new server will auto-increment to 5174, 5175, etc.

### Module errors after npm install
Try:
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📂 File Locations

```
proto-kit/
├── app-shell/slack/
│   ├── maestro.html                           → Entry point
│   ├── src/
│   │   ├── maestro-main.tsx                   → React root
│   │   └── components/
│   │       └── maestro-conversation-view/     → Main component
│   └── package.json
├── README-MAESTRO.md                          → Full documentation
└── MAESTRO-SUMMARY.md                         → Implementation summary
```

---

## 📞 Help

If you're still unable to run the prototype after installing Node.js, let me know and I can:
1. Help debug the Node.js installation
2. Create a deployed version you can access via URL
3. Record a video walkthrough of the prototype
