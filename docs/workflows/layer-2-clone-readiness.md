# Helper — Layer 2 clone readiness

Every flow that touches git calls this silently at the start. Only surfaces output if something is fixed or changed.

## Steps

1. Read `.claude/execute-state.yaml`. If `clone_bootstrapped_at` is set and Layer 2 has run recently, return OK silently.
2. Ensure `coreapp-default-upstream` remote exists and points at `git@git.soma.salesforce.com:a-guevara/design-system-2-starter-kit.git`. If missing or different, add/update. Set `pushurl=no-push`.
3. Ensure `slack-upstream` remote exists and points at `git@git.soma.salesforce.com:a-rice/slackcrm-hg.git`. If missing or different, add/update. Set `pushurl=no-push`.
4. Run `git submodule status` — if any submodule reports as uninitialized, run `git submodule update --init --recursive`.
5. For each submodule, ensure its local `origin` has `pushurl=no-push` (only if the submodule is initialized).
6. Update `.claude/execute-state.yaml`: set `clone_bootstrapped_at` to now (ISO 8601).
7. If any step actually changed state: report in one short sentence ("I set up the app-shell remotes for you"). Otherwise: stay silent.

## Why idempotent

A user may invoke flows many times over the life of a clone. Remote configuration drift (someone manually runs `git remote remove`, a teammate's setup script writes different URLs, etc.) needs to be correctable without requiring the user to know anything happened. Every flow starting with this helper means the clone is always in a known-good state by the time the substantive work begins.

## Why the submodule pushurl step

`pushurl=no-push` on each submodule's `origin` is a defense-in-depth safeguard against accidental pushes to the upstream app-shell repos. It's local-only config (not in `.gitmodules`), so a fresh clone doesn't inherit it — Layer 2 re-applies it on each clone.
