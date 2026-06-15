# Getting started with proto-kit

This is a walkthrough for your **first project**, end to end. By the time you're done you'll have:

- A new project branch (`p/<your-project>`) with both app shells set up
- A small visible change you made yourself
- A committed-and-pushed working tree
- A live preview URL you can share with the team

The whole thing is conversational. You talk to Claude; Claude does the git work. Plan on **30–45 minutes** for your first run.

> **Audience:** designers, PMs, and anyone in the Growth UX org who wants to stand up a high-fidelity prototype. Assumes no git knowledge.

---

## Before you start

Make sure your machine is set up. The Salesforce AI team's canvas — **[Getting Started with Claude Code: DevBar, Claude, AI Suite & MCP](https://salesforce.enterprise.slack.com/docs/T01G0063H29/F0AU7D41HSL)** — installs everything you need: Claude Code, DevBar, the right CLI tools, and access to internal GitHub.

If something looks off, just ask Claude — *"is my machine ready for proto-kit?"* — when you open the repo. The first thing it does is check.

---

## Step 1 — Join the Sales Cloud & Growth Design Engineering GitHub org

proto-kit lives in the **`scg-design-engineering`** org on `git.soma.salesforce.com`. To clone the repo, push commits, and publish previews, you have to be a member of that org.

To join:

1. Open our Slack channel **[#scg-prototyping-adlc](https://salesforce.enterprise.slack.com/archives/C0B0GCNG2AX)**
2. Run the workflow **[SCaG Design Eng - New git.soma membership](https://slack.com/shortcuts/Ft0B9ZMME800/d6cbb573a174dd1ad4742a6ae649eec3)** from the channel's shortcuts menu (or the `+` plus button next to the message field)
3. Fill it out and submit

You'll get an invite email from `git.soma.salesforce.com`. Accept it before moving on.

---

## Step 2 — Open the repo in Claude Code

Clone proto-kit to a folder you like (e.g. `~/Projects/proto-kit`), then open it in Claude Code.

When you open it for the first time, Claude runs a **machine readiness check** in the background. If anything's missing (git, gh, Node, npm, internal GitHub auth), Claude will offer to fix it for you. Say yes.

You'll be on the `main` branch. You won't write any code on `main` — every prototype lives on its own project branch.

---

## Step 3 — Start a project

Pick a short name in `kebab-case` for your prototype (e.g. `agent-onboarding`, `pipeline-redesign`). Then say:

> **"Start a new project called agent-onboarding"**

Claude will:

1. Make sure no project with that name (or a close match) already exists
2. Ask you for a **one-line description** ("what is this prototype exploring, and why?")
3. Use your git email as the owner
4. Create a `p/agent-onboarding` branch off `main`
5. Vendor in both app shells (`lex-slds` and `slack`) so you can edit them
6. Wire up `npm install` to work locally
7. Push the branch to origin

You'll end up on `p/agent-onboarding` with `app-shell/lex-slds/` and `app-shell/slack/` containing real, editable code. **You did not have to type any git commands.**

> **What's actually happening under the hood:** the app shells are pulled in as `git subtree`s from `scg-design-engineering/lex-slds` and `scg-design-engineering/slack`. The shells stay on the read-only upstreams; your edits live only on your project branch. You don't need to track this — Claude does.

---

## Step 4 — Run the app locally

Now make the prototype run on your machine.

> **"Run the lex-slds app locally"**

Claude installs dependencies (one-time, takes ~30s the first run) and starts the dev server. You'll get a `http://localhost:5173/` URL. Open it in your browser; you should see a working Lightning Experience UI with a few apps in the App Launcher.

The same works for slack (`http://localhost:5174/` by default) — just say *"run the slack app locally"*.

---

## Step 5 — Make a small visible change

Now make something obvious so you can tell your prototype is yours.

The lex-slds shell has a Home page with a "Welcome to the Salesforce UI Starter Kit" header. Try:

> **"On the lex home page, change the welcome header to say 'Welcome to my agent onboarding prototype'."**

Claude will find the file, edit it, and tell you what changed. Refresh the browser — your new text should be there.

If you want to go bigger:

- *"Add a new section to the home page with three example cards"*
- *"Change the Standard App's color theme to use teal accents"*
- *"Make the Leads tab the default landing page when I open the Sales app"*

You can keep iterating in plain English. If Claude misunderstands, say so — *"actually, I meant the title at the top, not the page header"* — and it'll redo it.

---

## Step 6 — Save your work

When you have something you want to keep:

> **"Commit and push my changes"**

Claude will:

1. Show you what changed
2. Suggest a commit message
3. Ask you to approve before committing
4. Push to origin

Your work is now safe on the remote — even if you close your laptop. Anyone can check out `p/agent-onboarding` and see exactly what you have.

---

## Step 7 — Publish a preview

The reason proto-kit exists: **share a clickable, working prototype with the team without standing up a server**.

> **"Publish a preview"**

Claude will:

1. Build both app shells for production-style hosting
2. Push the built output to the repo's `gh-pages` branch
3. Give you a URL like `https://git.soma.salesforce.com/pages/scg-design-engineering/proto-kit/agent-onboarding/base/` — and copy it to your clipboard

The URL is **internal only** — anyone on the corp network or VPN can open it; it requires no auth beyond `git.soma`. Drop it in Slack, in a Doc, or paste it into a stakeholder review.

GitHub Pages takes ~30 seconds to refresh after a publish. If the URL 404s, wait a minute and reload.

You can re-publish anytime — just say *"refresh the preview"*. Each publish overwrites the previous one for that project.

---

## What about revisions?

Sometimes you want to try an idea you might throw away — without affecting the main version of your project. That's a **revision** (a "rev").

> **"Start a rev called nav-redesign"**

This makes a `rev/agent-onboarding/<your-username>/nav-redesign` branch off your project. You edit, commit, and publish previews from it just like you would the project — but the URL is namespaced under the rev so you can have multiple variations live at the same time.

When the rev is ready to merge back into the project, *"open a PR"* — Claude opens a PR that targets the project branch (never `main`).

---

## What proto-kit will *not* do for you

- Push to `main`. Project branches never merge to `main`. They live forever as design artifacts.
- Force-push or rebase your project branch. Your history is append-only.
- Delete branches. Branch deletion is opt-in only — you have to explicitly ask.
- Edit the app shells on your behalf. Changes to the upstream shells live in those repos, not here.

These rules exist to protect your work and the team's. Claude will refuse and explain if you ask for one of them.

---

## Common things that come up

**"Where do I edit the home page of the Lightning shell?"**
Just ask: *"open the lex home page file"*. Claude finds it (`app-shell/lex-slds/src/modules/page/home/`) and shows you what's there.

**"My preview shows the old version"**
GitHub Pages caches aggressively. Hard-refresh (Cmd+Shift+R). If it's still old after a minute, ask Claude to *"check the preview status"* — it'll confirm what's actually on `gh-pages`.

**"I want to start over"**
Best path: leave your old project branch on origin (it's a record of what you tried) and start a new project with a different name. *"Start a new project called X"*.

**"I broke npm install"**
Ask: *"npm install isn't working in the app shell"*. Claude knows the corp-network nuances around the Salesforce nexus and will walk you through it.

---

## Where to go next

- **CLAUDE.md** in the repo root — what Claude actually knows and the rules it follows
- **[docs/workflows/](workflows/)** — every named flow Claude can run, written in plain English
- **[docs/engineering-reference.md](engineering-reference.md)** — for engineers maintaining the repo plumbing
- **`#claude-code-help`** on Slack — for setup or general Claude Code questions
