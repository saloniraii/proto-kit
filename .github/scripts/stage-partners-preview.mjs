import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = '.pages';
const project = 'partners';
const shell = 'lex-slds';
const flows = ['flow-1', 'flow-2'];
const builtAt = new Date().toISOString();

await rm(output, { recursive: true, force: true });
await mkdir(join(output, '_assets'), { recursive: true });
await cp('_template/gh-pages-wrapper/proto-kit-banner.js', join(output, '_assets/proto-kit-banner.js'));
await writeFile(join(output, '.nojekyll'), '');

for (const flow of flows) {
  const destination = join(output, project, flow, shell);
  await mkdir(destination, { recursive: true });
  await cp('app-shell/lex-slds/dist', destination, { recursive: true });

  const indexPath = join(destination, 'index.html');
  const index = await readFile(indexPath, 'utf8');
  await writeFile(indexPath, index.replace('</body>', '<script src="../../../_assets/proto-kit-banner.js"></script>\n</body>'));

  await writeFile(join(output, project, flow, 'manifest.json'), JSON.stringify({
    schema_version: 1,
    project,
    rev: flow,
    branch: 'p/new-channel-manager-console-page',
    git_sha: process.env.GITHUB_SHA?.slice(0, 8) ?? 'local',
    built_at: builtAt,
    author: { handle: 'saloniraii', name: 'Saloni Rai' },
    shells: [{ id: shell, label: 'Partners', path: `${shell}/`, ok: true }],
  }, null, 2));
}

await writeFile(join(output, project, 'manifest.json'), JSON.stringify({
  schema_version: 1,
  project,
  status: 'in_progress',
  description: 'Partners console prototype',
  owner: 'saloni.rai@salesforce.com',
  last_published_at: builtAt,
  revs: flows.map((name) => ({
    name,
    branch: 'p/new-channel-manager-console-page',
    last_built_at: builtAt,
    shells: [{ id: shell, label: 'Partners', path: `${shell}/`, ok: true }],
  })),
}, null, 2));

const redirect = (target) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${target}"><title>Partners prototype</title></head><body><a href="${target}">Open Partners prototype</a></body></html>`;
await writeFile(join(output, 'index.html'), redirect(`${project}/flow-1/${shell}/#/console/partners`));
await writeFile(join(output, project, 'index.html'), redirect(`flow-1/${shell}/#/console/partners`));
