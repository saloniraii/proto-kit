# Flow — Work on project

The single entry point for "I want to be working on project X now." Users say something like:
- "work on project <name>"
- "I want to work on <name>"
- "start a new project called <name>"
- "switch to project <name>"
- "check out project <name>"
- "pick up where I left off on <name>"
- "take me to <name>"
- "let me work on <name>"
- "open project <name>"

**Interpret liberally.** Any sentence whose apparent goal is "be on project X now" routes here. Ask only if genuinely ambiguous.

## Steps

1. **Layer 2** — quick verify we're in a proto-kit clone (see [layer-2-clone-readiness.md](layer-2-clone-readiness.md)). Project-branch bootstrap (remotes, submodule init) is **not** part of this step — it happens inside the Create-new-project sub-flow, on the project branch.

2. **Layer 1** — read `machine_ready.*` from `.claude/execute-state.yaml`. If any status is `missing` or `version_mismatch`:
   - Present the specific failing check(s) in plain English ("git isn't installed on this machine" — not "git missing: unknown").
   - Reference the canonical remediation (see [remediation.md](remediation.md)).
   - Ask: "Want me to fix these for you? I'll switch into auto-accept edits mode for the duration so I can install things without asking you to click 'approve' repeatedly."
   - If yes → flip into auto-accept-edits mode, run the remediation commands, re-run Layer 1 to confirm, flip back out.
   - If no → stop the flow; don't proceed to step 3.

3. **Fetch and inspect origin.** `git fetch origin --prune` (silent unless fetch errors). Then check: does `origin/p/<name>` exist?

4. **Route based on state AND phrasing:**
   - **`origin/p/<name>` exists** → Ask: "Project `p/<name>` already exists. What would you like to do?
       - (a) Check it out and continue working on it
       - (b) Start a new revision branch on it
       - (c) That's not what I wanted — let me pick a different name"
     Route to the appropriate sub-flow.
   - **`origin/p/<name>` doesn't exist** → Look for close matches among `origin/p/*`:
       - Levenshtein distance ≤ 2 to any existing name, OR
       - Case-insensitive match after normalizing separators (`-`, `_`, none)
       - If the user's phrasing strongly implied *existing* work ("pick up where I left off on X", "continue with X", "get back to X"), and no exact match exists:
           - If close match(es) exist → surface as "I don't see `p/<name>` — did you mean `p/<match>`?"
           - If no close match → "I don't see a project called `p/<name>` on origin. Want me to list projects that do exist so you can pick, or create a new one?" — don't jump straight to creating.
       - If the user's phrasing was neutral ("work on X", "switch to X") or implied *new* work ("start a new project called X"):
           - If close match(es) exist → "I see `p/<match>` — did you mean that, or do you really want to create `p/<name>`?"
           - If no close match → "I'll create a new project called `p/<name>`. Confirm?"

5. **Route to sub-flow** based on the answer:
   - Create new project → [create-new-project.md](create-new-project.md)
   - Check out existing project → [check-out-existing-project.md](check-out-existing-project.md)
   - Start a revision (on existing project) → [start-a-revision.md](start-a-revision.md)

## Success criteria

- User's intent was resolved without forcing them to re-state it
- Close-match detection prevented accidental duplicate-project creation
- State changes (if any) reported in one short sentence
- `.claude/execute-state.yaml`'s `current_project` reflects the final state
