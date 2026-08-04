# Sub-flow — Create new project

Creates a new `p/<name>` branch off `main`, sets up the project-branch bootstrap, converts the app-shell submodules to subtrees, seeds scaffolding, and publishes.

**Preconditions:** `origin/p/<name>` does not exist; user has confirmed creating new.

## No mode-switching needed

This flow runs ~12 git commands in sequence. The proto-kit `settings.json` pre-allowlists every pattern used here via `permissions.allow`, so Claude Code will execute them without prompting as long as the user is in `default` mode.

**Do not** toggle auto-accept-edits mode. That mode only covers file edits, not Bash, and switching it doesn't change how git commands are handled — but it does change how file writes work, which can mask a bug the user would want to see.

If a prompt does appear for a git command during this flow, that means either (a) someone added a new command to the flow without updating the allowlist, or (b) the user is running a variant pattern we didn't anticipate. Add the pattern to `.claude/settings.json` `permissions.allow` and continue. See [engineering-reference.md § Bash allowlist](../engineering-reference.md) for the pattern-design guide.

## Steps

### 1. Fork main into the project branch

1. `git switch main`
2. `git pull --rebase origin main` (fast-forward; pure refs update)
3. `git switch -c p/<name>`

Everything after this point happens on the project branch. `main` is not touched again.

### 2. Project-branch bootstrap (remotes + submodule init)

We need the app-shell upstreams configured before we can do the subtree work. This is where remote-add and submodule init happen — **on the project branch**, not on `main`.

1. Add the upstream remotes with push disabled (idempotent — `||` handles the "already exists" case):
   - `git remote add lex-slds-upstream git@git.soma.salesforce.com:scg-design-engineering/lex-slds.git 2>/dev/null || true`
   - `git remote set-url --push lex-slds-upstream no-push`
   - `git remote add slack-upstream git@git.soma.salesforce.com:scg-design-engineering/slack.git 2>/dev/null || true`
   - `git remote set-url --push slack-upstream no-push`
   - `git remote add ms-teams-upstream git@git.soma.salesforce.com:scg-design-engineering/ms-teams.git 2>/dev/null || true`
   - `git remote set-url --push ms-teams-upstream no-push`
   - `git remote add spiff-upstream git@git.soma.salesforce.com:scg-design-engineering/spiff.git 2>/dev/null || true`
   - `git remote set-url --push spiff-upstream no-push`
2. Initialize the submodules so we can deinit them (step 3 needs a populated working tree):
   - `git submodule update --init --recursive`
3. Harden each submodule's origin against accidental push. **Guard each command on the
   submodule actually being its own initialized git repo.** `git -C <path>` falls back to
   the nearest enclosing `.git`, so if a submodule failed to initialize (e.g. its target
   directory was non-empty — leftover gitignored `node_modules/`/`dist/` aborts the clone),
   an unguarded `git -C app-shell/<shell> remote set-url --push origin no-push` silently
   retargets the **superproject's** `origin` and sets `remote.origin.pushurl = no-push` —
   which then breaks the `git push -u origin p/<name>` in step 7
   (`fatal: 'no-push' does not appear to be a git repository`).

   ```bash
   for shell in lex-slds slack ms-teams spiff; do
     if [ "$(git -C "app-shell/$shell" rev-parse --show-toplevel 2>/dev/null)" = "$(pwd)/app-shell/$shell" ]; then
       git -C "app-shell/$shell" remote set-url --push origin no-push
     else
       echo "WARN: app-shell/$shell is not an initialized submodule repo — skipping push-hardening (an unguarded git -C here would retarget the superproject's origin)"
     fi
   done
   ```

No commit here — this is all `.git/config` level, not tracked content.

### 3. De-submodule the app-shells

1. `git submodule deinit -f app-shell/lex-slds app-shell/slack app-shell/ms-teams app-shell/spiff`
2. `git rm app-shell/lex-slds app-shell/slack app-shell/ms-teams app-shell/spiff`
3. `git rm -f .gitmodules` (**required** — the previous `git rm` leaves `.gitmodules` empty but still tracked, which falsely signals "this repo uses submodules")
4. `rm -rf .git/modules/app-shell` (shell command, removes cached submodule metadata)
5. Commit: `"p/<name>: remove app-shell submodules (prep for subtree)"`

### 4. Subtree-add from upstream remotes

1. `git subtree add --prefix=app-shell/lex-slds lex-slds-upstream main --squash`
2. `git subtree add --prefix=app-shell/slack slack-upstream main --squash`
3. `git subtree add --prefix=app-shell/ms-teams ms-teams-upstream main --squash`
4. `git subtree add --prefix=app-shell/spiff spiff-upstream main --squash`

   Each adds 2 commits (a squashed-import and a merge). No user commit needed — subtree-add commits itself.

> **Publishing is proto-kit's responsibility, not the shell's.** The app-shell source repos
> (`scg-design-engineering/{lex-slds,slack}`) ship **no `deploy` script and no `gh-pages`
> dependency** — they only build (`npm run build:preview` → `dist/`). All publishing to the
> `gh-pages` branch happens through [publish-preview.md](publish-preview.md), so there is
> nothing to neutralize in the vendored subtree at add-time.

### 5. Clear stale lockfiles so npm resolves against the user's registry

> **proto-kit is public-npm-first.** We do **not** commit a registry-pinning
> `.npmrc` into the app-shells. The shells depend only on public-scope packages
> (`@salesforce-ux/*`, `@lwc/*`), all dual-published to public npm, so npm's
> built-in default registry works out of the box — and a user who has a working
> Salesforce Nexus setup keeps it transparently. Pinning a registry in-tree would
> override both. See [engineering-reference.md § npm registry policy](../engineering-reference.md#npm-registry-policy) for the full rationale and the trigger that would flip proto-kit back to Nexus-required.

**Pre-gate: can npm resolve packages at all?** Check `.claude/execute-state.yaml` `machine_ready.npm_packages.status`.

- `ready` → proceed; nothing to set up.
- `nexus_broken` → the user has a Nexus `~/.npmrc` whose token was rejected. proto-kit needs only public packages, so the fix is a **project-scoped public fallback** — write `app-shell/<shell>/.npmrc` pointing at public npm (see below), which overrides their broken global config **without touching `~/.npmrc`** and without re-minting a token. (Offer this; it's the lightest unblock. If they'd rather repair Nexus globally, route to [setup-nexus-npm.md](setup-nexus-npm.md) `--nexus`.)
- `unreachable` / `probe_failed` / `missing` → **stop** and route to [setup-nexus-npm.md](setup-nexus-npm.md); these are environment problems a `.npmrc` won't fix.

**Lockfiles (always, regardless of registry).** A committed `package-lock.json` hardcodes `resolved` URLs (and can carry registry auth artifacts), which npm v7+ prefers over any registry config — so a lockfile must never be tracked in a subtree, or it will pin whatever registry the upstream maintainer used. The root `.gitignore` already excludes `package-lock.json` at any depth, so `npm install` regenerates it locally without re-tracking. The app-shell sources now gitignore their own lockfiles too, so a fresh `subtree add` usually imports none — but older snapshots may still carry one, and `git subtree add` commits the upstream tree verbatim, so remove any imported lockfile defensively.

For **each** of `app-shell/lex-slds/`, `app-shell/slack/`, `app-shell/ms-teams/`, and `app-shell/spiff/`:

```
git rm --ignore-unmatch app-shell/<shell>/package-lock.json
```

If any lockfile was actually removed, commit it:
```
git add -A app-shell/lex-slds app-shell/slack app-shell/ms-teams app-shell/spiff
git commit -m "p/<name>: drop upstream lockfiles (npm resolves against local registry)"
```
If `git status` shows nothing staged (no lockfiles were imported), there is nothing to commit — skip the commit.

**Only in the `nexus_broken` fallback case**, additionally write a project-scoped public `.npmrc` for each shell and commit it:
```
# app-shell/<shell>/.npmrc
registry=https://registry.npmjs.org/
```
```
git add app-shell/lex-slds/.npmrc app-shell/slack/.npmrc app-shell/ms-teams/.npmrc app-shell/spiff/.npmrc
git commit -m "p/<name>: pin app-shells to public npm (project-scoped fallback)"
```
Note these `.npmrc` files are **gitignored by default** (see `.gitignore` → `app-shell/*/.npmrc`), so committing them requires `git add` of the explicit paths. Most projects will never need this — only commit it when a contributor's machine is in the `nexus_broken` state and you've chosen the fallback over a global Nexus repair.

### 6. Seed scaffolding from `_template/`

1. `cp _template/project.yaml ./project.yaml` (overwrites `main`'s template manifest)
2. `cp -r _template/mock-data ./mock-data`
3. `cp -r _template/configs ./configs`
4. Prompt the user for project metadata:
   - **name** — Project title (e.g., "Mobile Scheduler Redesign")
   - **description** — 1-2 sentence summary: what is this prototype exploring, and why? (Supports rich text HTML)
   - **owner** — Owner email (default: `git config user.email`)
   - **team** — Team members (comma-separated or none)
5. Fill into `project.yaml`: `name`, `owner`, `team`, `created` (today's date), `updated` (today's date), `status: draft`, `description`.
6. Create initial `loom.json` in `docs/foundry-assets/<name>/` with minimal seed structure:
   ```bash
   mkdir -p "docs/foundry-assets/<name>/images"
   cat > "docs/foundry-assets/<name>/loom.json" <<EOF
   {
     "version": "1.0",
     "title": "<name from step 4>",
     "description": "<description from step 4>",
     "clouds": [],
     "jobPerformers": [],
     "jobsToBeDone": [],
     "category": "",
     "release": "",
     "visibility": "public",
     "topics": [],
     "surfaces": [],
     "designStatus": "Gathering Info",
     "contributors": {
       "design": [],
       "pm": [],
       "engineering": [],
       "cx": [],
       "research": [],
       "content": []
     },
     "openItems": "",
     "validationStatus": "",
     "impact": "",
     "links": {
       "prototype": "",
       "feedback": "",
       "v2om": "",
       "prd": "",
       "deck": "",
       "video": "",
       "figma": "",
       "github": ""
     },
     "gallery": {
       "screenshots": []
     }
   }
   EOF
   ```
   This seeds `loom.json` with empty/default values. As you work with the user, fill in details conversationally — no big upfront form.

### 7. Commit and push

1. Stage (by path, not `-A`): `git add project.yaml mock-data configs docs/foundry-assets`
2. Commit: `"p/<name>: seed project scaffolding"`
3. `git push -u origin p/<name>`

### 8. Update state and report

1. Update `.claude/execute-state.yaml`: `current_project: "p/<name>"`, add entry to `projects`.
2. Flip auto-accept-edits mode back off if you turned it on.
3. Tell the user: "Project `p/<name>` is ready. You can start making changes now, or say 'start a revision' to open a topic branch."

## Success criteria

- `app-shell/lex-slds/`, `app-shell/slack/`, `app-shell/ms-teams/`, and `app-shell/spiff/` contain real tree content (mode 100644 files, not 160000 gitlinks)
- `.gitmodules` does not exist on this branch
- `project.yaml` is filled in (no remaining `<placeholder>` values)
- Branch exists on both local and origin; user is on the branch
- `.claude/execute-state.yaml` has `current_project: "p/<name>"`
- `main` on the user's clone is untouched (no submodules initialized there)

## Common failures

- **`git rm` refuses to remove `.gitmodules` because it has staged changes** — the `git rm -f .gitmodules` step with `-f` handles this.
- **`git subtree add` says "prefix already exists"** — means step 3 didn't fully remove the submodule working tree. Check `ls app-shell/` after step 3; should only see `README.md`.
- **`git remote add` says "remote already exists"** — from a prior project run. The `|| true` in step 2.1 handles this; the `set-url --push` that follows ensures the push URL is correct either way.
- **`git submodule update --init` asks for credentials** — means the user's `gh` auth against `git.soma.salesforce.com` isn't set up. This should have been caught by the Layer 1 SessionStart hook; if it surfaces here, point the user at [remediation.md](remediation.md).
- **`git push -u origin p/<name>` fails with `fatal: 'no-push' does not appear to be a git repository`** — the step-2.3 push-hardening ran against a path that wasn't an initialized submodule repo (usually leftover gitignored artifacts in `app-shell/<shell>/` aborted its clone in step 2.2), so `git -C` walked up and set the **superproject's** `remote.origin.pushurl` to `no-push`. Restore it with `git remote set-url --push origin "$(git remote get-url origin)"` (or `git config --unset remote.origin.pushurl`), then re-push. The guarded loop in step 2.3 prevents this.
