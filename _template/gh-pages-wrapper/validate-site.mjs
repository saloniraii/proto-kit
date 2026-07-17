#!/usr/bin/env node
// Pre-publish sanity check for the proto-kit gh-pages site.
//
// WHAT THIS IS
//   A zero-dependency, offline, sub-second gate that publish-preview.md runs
//   against the STAGED gh-pages worktree (.cache/proto-kit-pages/) *after*
//   regenerating manifests + landing pages (step 7) and *before* commit/push
//   (step 8). If it fails, publish-preview.md STOPS the push and hands the
//   agent a self-heal playbook (see docs/workflows/publish-preview.md
//   "Pre-publish validation").
//
// WHY IT EXISTS
//   The landing pages are client-rendered: each index.html fetches a sibling
//   manifest.json and builds the DOM in the browser. Nothing else verifies
//   that the manifest a publish run hand-wrote actually satisfies the field
//   contract the committed templates read. A drift there (e.g. `project` vs
//   `name`, `revisions` vs `revs`) silently ships a broken site — every
//   "Open" link resolving to href="/" (the git.soma root, a 404) is exactly
//   the failure this guard now prevents.
//
// CONTRACT (single source of truth for the manifest<->template agreement)
//   Root manifest    { schema_version, projects:[ ROOT_PROJECT ] }
//   ROOT_PROJECT     { name, status?, owner?, rev_count?, last_published_at? }
//   Project manifest { schema_version, project, status?, description?, owner?,
//                      last_published_at?, revs:[ PROJECT_REV ] }
//   PROJECT_REV      { name, branch?, last_built_at?, author?, shells?:[SHELL] }
//   Rev manifest     { schema_version, project, rev, branch?, git_sha?,
//                      built_at?, author?, shells:[ SHELL ] }
//   SHELL            { id, label?, path, ok:boolean, reason? }
//
//   `name`/`revs`/`last_built_at`/`rev_count` are CANONICAL. The templates
//   also tolerate the legacy aliases `project`/`revisions`/`built_at`/`rev`
//   for already-deployed manifests, but new writes MUST be canonical — so
//   this validator warns (not errors) on aliases to stop the drift spreading
//   while never blocking a heal of the existing site.
//
//   NAV BANNER: _assets/proto-kit-banner.js must exist at the site root (hard
//   error if missing — every shell <script>-tags it), and each ok shell's
//   index.html should contain that <script> (warning if absent — the shell
//   still opens, just without back-to-project / version chrome).
//
// USAGE
//   node _template/gh-pages-wrapper/validate-site.mjs <site-root> [--json]
//   exit 0 = OK (may include warnings)   exit 1 = at least one error
//
// It reads ONLY the filesystem under <site-root>. No network, no deps.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = process.argv[2];
const JSON_OUT = process.argv.includes("--json");

const errors = [];
const warnings = [];
const err = (code, msg) => errors.push({ code, msg });
const warn = (code, msg) => warnings.push({ code, msg });

// Reserved top-level entries that are NOT project directories.
const RESERVED = new Set(["_assets", "index.html", "manifest.json", "404.html", ".nojekyll"]);

function readJson(absPath, code) {
  try {
    return JSON.parse(readFileSync(absPath, "utf8"));
  } catch (e) {
    err(code, `${absPath}: ${e.message}`);
    return null;
  }
}

function listDirs(abs) {
  return readdirSync(abs, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
}

// Tolerant accessors — MUST mirror the templates' reader exactly.
const projName = (p) => (p.name != null ? p.name : p.project);
const projRevs = (m) => m.revs || m.revisions || [];
const revName = (r) => (r.name != null ? r.name : r.rev);

function main() {
  if (!ROOT || !existsSync(ROOT)) {
    err("no-site-root", `Site root not found: ${ROOT || "(missing argument)"}`);
    return report();
  }

  // 1. Site scaffolding the templates depend on. proto-kit-banner.js is the
  //    hover-reveal nav bar injected into every shell's index.html; if it's
  //    absent from _assets/, every shell's <script> tag 404s and the bar never
  //    appears — so its absence is a hard error, like the other scaffold files.
  for (const rel of ["index.html", "manifest.json", "_assets/styles.css", "_assets/proto-kit-mark.svg", "_assets/proto-kit-banner.js", "_assets/proto-kit-comments.js", ".nojekyll", "404.html"]) {
    if (!existsSync(join(ROOT, rel))) err("missing-scaffold", `Site root is missing ${rel}`);
  }

  // 2. Landing-page templates SHOULD match the committed source. This is a
  //    WARNING, not an error: the pages carry no per-site data (all data is in
  //    JSON), so an older deployed page still renders correctly as long as the
  //    data contract (checks 3-5) holds — both old and new templates read
  //    `name` first. Blocking a publish because an *untouched* older project's
  //    page predates a template change would be a false positive. Drift here
  //    only signals "an older page could be refreshed" or "a deployed page was
  //    hand-edited" — surfaced so the self-heal playbook can re-copy it.
  verifyTemplate(join(ROOT, "index.html"), "root-index.html", "root");

  const rootManifest = readJson(join(ROOT, "manifest.json"), "root-manifest-unparseable");
  if (rootManifest && !Array.isArray(rootManifest.projects)) {
    err("root-manifest-shape", "Root manifest.json has no `projects` array.");
  }

  const manifestNames = new Set(
    (rootManifest?.projects || []).map(projName).filter(Boolean)
  );
  const dirNames = listDirs(ROOT).filter((d) => !RESERVED.has(d));

  // 3. Every root-manifest project must resolve to a real, non-empty link.
  for (const p of rootManifest?.projects || []) {
    const name = projName(p);
    if (!name) {
      err("project-no-name", `A root-manifest project has neither \`name\` nor \`project\` — its card link would resolve to href="/" (the git.soma root, a 404).`);
      continue;
    }
    if (p.name == null && p.project != null) {
      warn("legacy-alias-project", `Root project "${name}" uses legacy \`project\` key; canonical is \`name\`.`);
    }
    if (!existsSync(join(ROOT, name))) {
      err("project-dir-missing", `Root manifest lists "${name}" but ${name}/ does not exist on the site — "Open" would 404.`);
    }
  }

  // 4. Orphan directories: a published dir the root manifest omits is
  //    unreachable from the index — invisible, but NOT visibly broken (no card,
  //    so no broken link). WARNING, not error: it must not block an unrelated
  //    publisher whose own project is fine. The self-heal playbook decides
  //    whether to relist or prune it.
  for (const d of dirNames) {
    if (!manifestNames.has(d)) {
      warn("orphan-dir", `Directory ${d}/ is published but absent from the root manifest — unreachable from the index (invisible, though its direct URL may still work). Relist it in the root manifest (publish-preview.md step 7) or prune the dir.`);
    }
  }

  // 5. Per-project + per-rev validation — ONLY for projects the root manifest
  //    actually links. These are the click-through paths a user can hit, so
  //    anything broken here is a hard error. Orphans (checked above) are not
  //    revalidated: they are unreachable, so they cannot 404 a user.
  for (const d of dirNames) {
    if (manifestNames.has(d)) validateProject(d);
  }

  return report();
}

function verifyTemplate(deployedAbs, sourceName, tier) {
  const sourceAbs = join(HERE, sourceName);
  if (!existsSync(deployedAbs) || !existsSync(sourceAbs)) return; // scaffold check already reported
  const a = readFileSync(deployedAbs, "utf8");
  const b = readFileSync(sourceAbs, "utf8");
  if (a !== b) {
    warn("template-drift", `${tier} index.html differs from _template/gh-pages-wrapper/${sourceName}. Either it predates a template update (harmless — re-copy to refresh) or a deployed page was hand-edited. Re-copy the template if you want the latest chrome (publish-preview.md step 7).`);
  }
}

function validateProject(proj) {
  const projDir = join(ROOT, proj);
  const projManifestPath = join(projDir, "manifest.json");
  const projIndexPath = join(projDir, "index.html");

  if (!existsSync(projManifestPath)) {
    err("project-manifest-missing", `${proj}/manifest.json is missing — the project page would show the "didn't load" fallback.`);
    return;
  }
  verifyTemplate(projIndexPath, "project-index.html", `${proj} project`);

  const pm = readJson(projManifestPath, "project-manifest-unparseable");
  if (!pm) return;

  const revs = projRevs(pm);
  if (pm.revs == null && pm.revisions != null) {
    warn("legacy-alias-revs", `${proj}: manifest uses legacy \`revisions\`; canonical is \`revs\`.`);
  }
  if (!Array.isArray(revs) || revs.length === 0) {
    err("project-no-revs", `${proj}/manifest.json lists no revs — the project page renders an empty list. Regenerate it from the ${proj}/<rev>/ dirs (publish-preview.md step 7).`);
    return;
  }

  const revDirs = new Set(listDirs(projDir));
  for (const r of revs) {
    const name = revName(r);
    if (!name) {
      err("rev-no-name", `${proj}: a rev has neither \`name\` nor \`rev\` — its card link would resolve to href="/".`);
      continue;
    }
    if (r.name == null && r.rev != null) {
      warn("legacy-alias-rev", `${proj}/${name}: rev uses legacy \`rev\` key; canonical is \`name\`.`);
    }
    if (!revDirs.has(name)) {
      err("rev-dir-missing", `${proj}: manifest lists rev "${name}" but ${proj}/${name}/ does not exist — "Open" would 404.`);
      continue;
    }
    validateRev(proj, name);
  }
}

function validateRev(proj, rev) {
  const revDir = join(ROOT, proj, rev);
  const revManifestPath = join(revDir, "manifest.json");
  const revIndexPath = join(revDir, "index.html");

  verifyTemplate(revIndexPath, "rev-index.html", `${proj}/${rev} rev`);

  if (!existsSync(revManifestPath)) {
    err("rev-manifest-missing", `${proj}/${rev}/manifest.json is missing — the shell picker would show the "didn't load" fallback.`);
    return;
  }
  const rm = readJson(revManifestPath, "rev-manifest-unparseable");
  if (!rm) return;

  const shells = rm.shells || [];
  if (!Array.isArray(shells) || shells.length === 0) {
    warn("rev-no-shells", `${proj}/${rev}: manifest declares no shells.`);
    return;
  }
  for (const s of shells) {
    if (s.ok === false) continue; // intentionally unavailable — reason is shown to the user
    const p = s.path || (s.id ? s.id + "/" : "");
    if (!p) {
      err("shell-no-path", `${proj}/${rev}: an ok shell has no \`path\` — its "Open" link would resolve to href="/".`);
      continue;
    }
    // The shell dir + its own index.html must exist, else the shell 404s.
    const shellDir = join(revDir, p);
    if (!existsSync(shellDir) || !statSync(shellDir).isDirectory()) {
      err("shell-dir-missing", `${proj}/${rev}: shell "${s.id || p}" points at ${p} but that directory is not in the staged site — its "Open" link would 404.`);
      continue;
    }
    const shellIndex = join(shellDir, "index.html");
    if (!existsSync(shellIndex)) {
      err("shell-no-index", `${proj}/${rev}: shell "${s.id || p}" has no index.html at ${p} — opening it would 404.`);
      continue;
    }
    // The canonical chrome is injected at publish time (publish-preview.md
    // step 4): banner + comments, both loaded from `../../../_assets/`. Their
    // absence doesn't 404 the shell — it just opens with no back-to-project
    // chrome or comment surface — so these are WARNINGS. Match the filename;
    // a same-dir "./proto-kit-banner.js" ref (a vendored copy that publish
    // should have stripped) also earns a warning because it means an older
    // shell copy is winning the __protoKitBanner guard.
    const html = readFileSync(shellIndex, "utf8");
    if (!/proto-kit-banner\.js/.test(html)) {
      warn("shell-no-banner", `${proj}/${rev}: shell "${s.id || p}" is missing the proto-kit nav banner (no proto-kit-banner.js <script> in its index.html). Re-inject the line from publish-preview.md step 4.`);
    } else if (!/_assets\/proto-kit-banner\.js/.test(html)) {
      warn("shell-vendored-banner", `${proj}/${rev}: shell "${s.id || p}" is loading proto-kit-banner.js from a shell-local path (not _assets/). Strip the local ref and inject the canonical one; publish-preview.md step 4.`);
    }
    if (!/proto-kit-comments\.js/.test(html)) {
      warn("shell-no-comments", `${proj}/${rev}: shell "${s.id || p}" is missing the proto-kit comment surface (no proto-kit-comments.js <script> in its index.html). Re-inject the line from publish-preview.md step 4.`);
    } else if (!/_assets\/proto-kit-comments\.js/.test(html)) {
      warn("shell-vendored-comments", `${proj}/${rev}: shell "${s.id || p}" is loading proto-kit-comments.js from a shell-local path (not _assets/). Strip the local ref and inject the canonical one; publish-preview.md step 4.`);
    }
  }
}

function report() {
  const ok = errors.length === 0;
  if (JSON_OUT) {
    process.stdout.write(JSON.stringify({ ok, errors, warnings }, null, 2) + "\n");
  } else {
    for (const w of warnings) process.stderr.write(`⚠︎  [${w.code}] ${w.msg}\n`);
    for (const e of errors) process.stderr.write(`✖  [${e.code}] ${e.msg}\n`);
    if (ok) {
      process.stdout.write(`✓ Pre-publish check passed — ${warnings.length} warning(s).\n`);
    } else {
      process.stderr.write(`\n✖ Pre-publish check FAILED — ${errors.length} error(s), ${warnings.length} warning(s). Nothing was pushed.\n`);
    }
  }
  process.exit(ok ? 0 : 1);
}

main();
