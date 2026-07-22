# Welcome to the Momentum Call Library prototype

You're looking at the **project branch** for our Call Library exploration. If you cloned this repo and landed here, you have everything you need to start your own exploration. This note explains what the project is, how the branches relate, and the exact steps to get going.

You talk to Claude in plain language. Claude handles the git mechanics — you don't need to know what a branch, subtree, or PR is under the hood.

---

## What this project is

**Momentum Call Library** — a high-fidelity prototype exploring iterations to the Call Library experience that will be part of the new Momentum integration. We're prototyping against the **lex-slds** app shell (Lightning Experience + SLDS 2) and, where relevant, the **slack** shell.

The working prototype lives at `app-shell/lex-slds/`. Route: `/sales/call-library`. What's built so far:

- The **Call Library table** (`src/modules/ui/callLibraryTable`) — three modes (upcoming / recorded / collections), drag-to-resize columns, per-cell row hover.
- **Invitees popover** (`ui/attendeePopover`) and **mapping-status popovers** (`ui/mappingPopover`) — hover cards for the Participants and "Needs Attention" Related To indicators.

See `project.yaml` for status, team, and links.

---

## How the branches relate

Think of it as three layers, from "pristine template" down to "your experiment."

```
main                                    ← clean template. Nobody touches it directly.
  └── p/momentum-call-library           ← THIS branch. The shared project. Permanent.
        ├── rev/momentum-call-library/csellinger/call-library-MVP   ← Chris's work
        ├── rev/momentum-call-library/<you>/<your-idea>             ← your work
        └── rev/momentum-call-library/<teammate>/<their-idea>       ← someone else's
```

**`main` — the template.** An empty prototyping harness. Nothing project-specific ever lands here, and you never work on it directly. (You won't even see the prototype files on `main` — they fill in on the project branch.)

**`p/momentum-call-library` — the shared project (this branch).** This is home base for the Call Library exploration. It holds the real, editable prototype files and is the thing everyone branches off of. It's **permanent** — it never merges back into `main`, and its history is never rewritten. Treat it as the canonical state of the project.

**`rev/momentum-call-library/<you>/<name>` — your exploration.** This is where *you* actually work. One branch per person, per idea. You iterate freely here without touching anyone else's work.

---

## Getting started (your first exploration)

1. **Make sure your machine is set up.** If this is your first proto-kit repo, follow the setup canvas linked in [`README.md`](README.md#first-time-setup) first. When you open the repo, Claude also checks your machine and offers to fix what's missing.

2. **Open this repo in Claude Code** and say:

   > **"Work on momentum-call-library"**

   Claude checks out this project branch and gets you current.

3. **Start your own exploration:**

   > **"Start a revision called <your-idea>"**

   Claude cuts you a `rev/momentum-call-library/<you>/<your-idea>` branch, already pointed at this project branch. Now you're in your own sandbox.

4. **Iterate.** Change the prototype, then save whenever you like:

   > **"Commit and push my changes"**

   This saves your work to *your* rev branch on the server. It does **not** share it with anyone or open a review — pushing is just saving.

5. **Preview / share** a running version anytime:

   > **"Publish a preview"**

   Claude gives you a link you can send to the team.

---

## Two ways your exploration can end (both are fine)

The whole point of this setup is that **some explorations get merged and some just live on** — both are first-class.

- **Merge it up.** If your work should become part of the shared project, say **"Open a PR."** Claude opens a pull request from your rev branch into `p/momentum-call-library` (never into `main`). Someone reviews it, and once merged, your work is part of the shared project.

- **Leave it as an exploration.** If it was a "what if" that doesn't need to merge, just leave it. Your rev branch stays as a standalone exploration — it's never deleted, and it stays discoverable and previewable. That's a valid, expected outcome.

---

## A few rules worth knowing

You don't have to memorize these — Claude enforces them — but they explain *why* things work the way they do:

- **Explorations only ever merge into the project branch, never into `main`.** `main` is the template; it stays clean.
- **Pushing ≠ sharing for review.** "Commit and push" saves your work. "Open a PR" is a separate, deliberate step.
- **The project branch is append-only.** Its history is never force-pushed or rewritten. If something needs a fresh start, cut a new rev.
- **Branches are never auto-deleted.** Even after a rev merges, its branch stays — it's a named design artifact the review site indexes. Deletion only happens if you explicitly ask.

---

## Before you can push

You'll need **write access** to `scg-design-engineering/proto-kit` to push your rev branch or open a PR. Without it you can clone and work locally, but you can't share. If pushing fails, that's usually why — ping Chris (`csellinger@salesforce.com`) to get added.

## Questions

- **`#claude-code-help`** — Claude Code setup and usage
- **Project owner:** Chris Sellinger (`csellinger@salesforce.com`)
- Deeper docs: [`README.md`](README.md), [`docs/engineering-reference.md`](docs/engineering-reference.md)
