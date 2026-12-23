/** Contracts owned by callers while the released workflow owns release execution. */
import assert from 'node:assert/strict';
import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { isScalar, parseDocument } from 'yaml';

/** Inputs and permissions the package deliberately passes to the shared transaction. */
interface ReleaseCaller {
  on: { schedule: { cron: string }[]; workflow_dispatch: { inputs: Record<string, { type: string; default?: boolean; required?: boolean }> } };
  permissions: Record<string, string>;
  jobs: { release: { uses: string; permissions: Record<string, string>; with: Record<string, string | boolean> } };
}

const text = readFileSync(resolve('.github/workflows/release.yml'), 'utf8');
const document = parseDocument(text, { uniqueKeys: true });
const caller = document.toJS() as ReleaseCaller;

const readme = readFileSync('README.md', 'utf8');
const rollout = readFileSync('docs/release-caller-rollout.md', 'utf8');

test('the published README identifies the npm package and the GitHub caller to bind', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as { name: string; repository: { url: string } };
  assert.equal(manifest.name, 'pm-rlm');
  assert.equal(manifest.repository.url, 'git+https://github.com/unbraind/pm-rlm.git');
  assert.ok(readme.includes(`npm package \`${manifest.name}\``));
  assert.match(readme, /organization `unbraind`, repository `pm-rlm`, workflow filename `release\.yml`/u);
  assert.match(readme, /[Ll]eave the environment name empty/u);
  assert.match(readme, /select `npm publish` under \*\*Allowed actions\*\*/u);
  assert.ok(readme.includes('https://github.com/unbraind/pm-rlm/blob/main/docs/release-caller-rollout.md#diagnose-an-exchange-404'));
});

test('the exchange 404 runbook checks public availability and always preserves refusal', () => {
  const probe = /^```sh\n([\s\S]*?)^```$/mu.exec(rollout.split('## Diagnose an exchange 404')[1] ?? '')?.[1];
  assert.ok(probe, 'missing public lookup for a refused exchange');
  const lookup = `curl() {
    printf '%s\\n' "$@" >&2
    printf '%s' "$lookup_status"
    return "$transport_exit"
  }`;
  for (const [status, transportExit, expected] of [
    ['200', '0', /pm-rlm is publicly listed/u],
    ['404', '0', /public registry also returned 404/u],
    ['503', '0', /public package availability is unknown/iu],
    ['000', '28', /public package availability is unknown/iu],
    ['200', '18', /public package availability is unknown/iu],
  ] as const) {
    const result: SpawnSyncReturns<string> = spawnSync('sh', ['-c', `${lookup}\n${probe}`], {
      encoding: 'utf8', env: { lookup_status: status, transport_exit: transportExit },
    });
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(result.stdout, expected);
    assert.match(result.stdout, /OIDC exchange refused/u);
    assert.deepEqual(result.stderr.trim().split('\n'), [
      '-q', '-sS', '--max-time', '15', '-o', '/dev/null', '-w', '%{http_code}', 'https://registry.npmjs.org/pm-rlm',
    ]);
  }
});

test('release evidence identifies the actual package preflight jobs and published coordinate', () => {
  const jobs = [
    '43586307784/job/132450529089',
    '45823447439/job/139945314832',
    '45852072069/job/140022430632',
  ];
  for (const job of jobs) assert.ok(rollout.includes(`https://github.com/unbraind/pm-rlm/actions/runs/${job}`), job);
  assert.ok(rollout.includes('https://registry.npmjs.org/-/npm/v1/attestations/pm-rlm@2026.11.26'));
});

test('release YAML is valid and delegates to exactly one canonical SHA-pinned job', () => {
  assert.deepEqual(document.errors, []);
  assert.deepEqual(Object.keys(caller.jobs), ['release']);
  assert.match(caller.jobs.release.uses, /^unbraind\/pm-ops\/\.github\/workflows\/daily-release\.yml@[a-f0-9]{40}$/u);
  assert.doesNotMatch(caller.jobs.release.uses, /@0{40}$/u);
  assert.deepEqual(Object.keys(caller.jobs.release).sort(), ['permissions', 'uses', 'with']);
});

test('Dependabot can replace the workflow SHA and canonical tag comment together', () => {
  const pin = document.getIn(['jobs', 'release', 'uses'], true);
  assert.ok(isScalar(pin));
  assert.match(pin.comment ?? '', /^\s*v\d{4}\.\d{2}\.\d{2}(?:-\d+)?\s*$/u);
  const dependabot = parseDocument(readFileSync('.github/dependabot.yml', 'utf8'), { uniqueKeys: true });
  assert.deepEqual(dependabot.errors, []);
  const config = dependabot.toJS() as { updates: { 'package-ecosystem': string; directory: string }[] };
  assert.ok(config.updates.some(update => update['package-ecosystem'] === 'github-actions' && update.directory === '/'));
});

test('caller grants the shared transaction permissions without workflow-level privileges or secrets', () => {
  assert.deepEqual(caller.permissions, {});
  assert.deepEqual(caller.jobs.release.permissions, { contents: 'write', 'pull-requests': 'write', actions: 'write', checks: 'read', 'id-token': 'write', issues: 'write' });
  assert.doesNotMatch(text, /secrets:|NPM_TOKEN|NODE_AUTH_TOKEN/u);
});

test('daily preparation and hourly reconciliation retain the canonical schedule and retirement opt-in', () => {
  assert.deepEqual(caller.on.schedule ?? [], [{"cron":"23 3 * * *"},{"cron":"41 * * * *"}]);
  assert.deepEqual(caller.on.workflow_dispatch.inputs['publication-commit'], { description: 'Protected merge SHA supplied by automated tag continuation', type: 'string', required: false });
  assert.deepEqual(caller.on.workflow_dispatch.inputs['retire-unpublished'], { description: 'Retire only owned untouched unpublished intent', type: 'boolean', default: false });
  assert.equal(caller.jobs.release.with['reconcile-only'], "${{ (github.event_name == 'schedule' && github.event.schedule == '41 * * * *') || inputs.retire-unpublished == true }}");
  assert.equal(caller.jobs.release.with['retire-unpublished'], "${{ github.event_name == 'workflow_dispatch' && inputs.retire-unpublished == true }}");
});

test('generation, checking and notes explicitly allow empty release sections before shared persistence ships', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
  for (const name of ['changelog', 'changelog:full', 'changelog:check', 'release:notes'].filter(name => Object.hasOwn(manifest.scripts, name))) {
    assert.ok(manifest.scripts[name]?.split(/\s+/u).includes('--include-empty'), name);
  }
  for (const name of ['changelog:full', 'changelog:check', 'release:notes']) assert.ok(Object.hasOwn(manifest.scripts, name));
});

test('package changelog entry points retain dependency updates', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
  for (const name of ['changelog', 'changelog:full', 'changelog:check', 'release:notes', 'changelog:automation']) {
    const command = manifest.scripts[name] ?? '';
    const delegated = /^npm run (\S+)/u.exec(command)?.[1];
    const optedIn = command.split(/\s+/u).includes('--dependency-updates')
      || (delegated !== undefined && (manifest.scripts[delegated]?.split(/\s+/u).includes('--dependency-updates') ?? false));
    assert.equal(optedIn, true, name);
  }
  for (const [name, command] of Object.entries(manifest.scripts)) {
    if (!/(?:^|[\s;|&])(?:pm-changelog|node\s+scripts\/pm-changelog\.ts)(?:\s|$)/u.test(command)) continue;
    assert.equal(command.split(/\s+/u).includes('--dependency-updates'), true, name);
  }
});

test('package-owned approval and preparation inputs are preserved', () => {
  assert.deepEqual(caller.jobs.release.with, {
  "reconcile-only": "${{ (github.event_name == 'schedule' && github.event.schedule == '41 * * * *') || inputs.retire-unpublished == true }}",
  "retire-unpublished": "${{ github.event_name == 'workflow_dispatch' && inputs.retire-unpublished == true }}",
  "release-enabled": "${{ github.repository == 'unbraind/pm-rlm' && (github.ref == 'refs/heads/main' || startsWith(github.ref, 'refs/tags/v')) && vars.PM_RELEASE_APPROVED == 'true' }}"
});
});
