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
2. Initialize the submodules so we can deinit them (step 3 needs a populated working tree):
   - `git submodule update --init --recursive`
3. Harden each submodule's origin against accidental push:
   - `git -C app-shell/lex-slds remote set-url --push origin no-push`
   - `git -C app-shell/slack remote set-url --push origin no-push`

No commit here — this is all `.git/config` level, not tracked content.

### 3. De-submodule the app-shells

1. `git submodule deinit -f app-shell/lex-slds app-shell/slack`
2. `git rm app-shell/lex-slds app-shell/slack`
3. `git rm -f .gitmodules` (**required** — the previous `git rm` leaves `.gitmodules` empty but still tracked, which falsely signals "this repo uses submodules")
4. `rm -rf .git/modules/app-shell` (shell command, removes cached submodule metadata)
5. Commit: `"p/<name>: remove app-shell submodules (prep for subtree)"`

### 4. Subtree-add from upstream remotes

1. `git subtree add --prefix=app-shell/lex-slds lex-slds-upstream main --squash`
2. `git subtree add --prefix=app-shell/slack slack-upstream main --squash`

   Each adds 2 commits (a squashed-import and a merge). No user commit needed — subtree-add commits itself.

3. **Neutralize the app-shell `gh-pages` deploy scripts.** Each upstream ships a
   `"deploy": "gh-pages -d dist …"` npm script, and the `gh-pages` package **force-pushes** the
   branch by default — so an inattentive `npm run deploy` from inside an app-shell would wipe
   every other prototype's preview off proto-kit's `gh-pages`. For **each** of
   `app-shell/lex-slds/package.json` and `app-shell/slack/package.json` that has a
   `scripts.deploy`, replace its value with exactly:
   ```
   echo 'Use the proto-kit publish-preview flow instead — see docs/workflows/publish-preview.md.' && exit 1
   ```
   Leave `dev`, `build`, and `build:gh-pages` alone — local dev and the preview build still work;
   only `deploy` is muzzled. Then commit:
   ```
   git add app-shell/lex-slds/package.json app-shell/slack/package.json
   git commit -m "p/<name>: neutralize app-shell gh-pages deploy scripts (use publish-preview)"
   ```
   (A later `git subtree pull` to refresh a shell re-introduces the upstream `deploy` script —
   re-run this neutralization after any refresh. Editing vendored subtree files on a project
   branch is allowed by hard rule #4; we are not pushing the subtree back — hard rule #3.)

### 5. Route app-shell npm installs through Salesforce nexus

**Pre-gate: Nexus credentials.** Before writing the per-subtree `.npmrc` files, check `.claude/execute-state.yaml` `machine_ready.npm_nexus.status`. If it is anything other than `ready`, **stop this step** and route to [setup-nexus-npm.md](setup-nexus-npm.md). When that flow returns successfully (`npm_nexus.status == ready`), resume here. Without working Nexus credentials, the `.npmrc` we write below will be syntactically correct but `npm install` will still 401 — which is a confusing two-failure-modes state for users to debug.

The public `registry.npmjs.org` is intermittently unreachable from Salesforce corp-net. The app-shell upstreams currently ship a `package-lock.json` that hardcodes `resolved` URLs against the public registry — which npm v7+ prefers over any registry config — so we must both write a `.npmrc` and remove the lockfile in each app-shell tree from our history.

The root `.gitignore` already excludes `package-lock.json` at any depth, so `npm install` will regenerate it locally on any contributor's clone without re-tracking. But `git subtree add` commits the upstream tree verbatim — lockfile included — so the subtree-import commit has it. We remove it explicitly.

For **each** of `app-shell/lex-slds/` and `app-shell/slack/`:

1. Write `app-shell/<shell>/.npmrc` with exactly:
   ```
   registry=https://nexus-proxy.repo.local.sfdc.net/nexus/content/groups/npm-all/
   ```
2. Remove the upstream-imported `app-shell/<shell>/package-lock.json`:
   ```
   git rm app-shell/<shell>/package-lock.json
   ```

Then commit the two changes as one:
```
git add app-shell/lex-slds/.npmrc app-shell/slack/.npmrc
git commit -m "p/<name>: route app-shell npm through salesforce nexus"
```

Skip this step if root-cause PRs against the upstream repos have already landed and propagated via `subtree pull` — check whether upstream already ships a `.npmrc` with the nexus URL and no lockfile. If so, nothing to do.

### 6. Seed scaffolding from `_template/`

1. `cp _template/project.yaml ./project.yaml` (overwrites `main`'s template manifest)
2. `cp -r _template/mock-data ./mock-data`
3. `cp -r _template/configs ./configs`
4. Prompt the user for project metadata:
   - description (one paragraph: what is this prototype exploring, and why?)
   - owner email (default: `git config user.email`)
   - team members (comma-separated or none)
5. Fill into `project.yaml`: `name`, `owner`, `team`, `created` (today's date), `updated` (today's date), `status: draft`, `description`.

### 7. Commit and push

1. Stage (by path, not `-A`): `git add project.yaml mock-data configs`
2. Commit: `"p/<name>: seed project scaffolding"`
3. `git push -u origin p/<name>`

### 8. Update state and report

1. Update `.claude/execute-state.yaml`: `current_project: "p/<name>"`, add entry to `projects`.
2. Flip auto-accept-edits mode back off if you turned it on.
3. Tell the user: "Project `p/<name>` is ready. You can start making changes now, or say 'start a revision' to open a topic branch."

## Success criteria

- `app-shell/lex-slds/` and `app-shell/slack/` contain real tree content (mode 100644 files, not 160000 gitlinks)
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
