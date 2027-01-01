import { getHistoryPath } from '@unbrained/pm-cli/sdk';
import { httpFixture, requestBody } from './http.ts';
import assert from 'node:assert/strict';
import { writeRlmSettings } from '../src/settings.ts';
import { execFile, spawnSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { activateExtensionForTest, decodeToon, runRegisteredCommandForTest } from '@unbrained/pm-cli/sdk/testing';
import extension from '../index.ts';
import { runCommand } from '../src/commands.ts';
import type { CommandHandlerContext } from '@unbrained/pm-cli/sdk/authoring';
import { runRlm } from '../src/engine.ts';
import { ScriptedModel, tracker, installExtension } from './helpers.ts';
import type { RlmAdaptiveResult } from '../src/adaptive.ts';

const cliEntry = join(import.meta.dirname, '../node_modules/@unbrained/pm-cli/dist/cli.js');

/** Invoke the actual host CLI rather than simulating its output renderer. */
function cli(root: string, workspace: string, args: string[], author: string | null = 'rlm-test') {
  return spawnSync(process.execPath, [cliEntry, 'rlm', ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, PM_PATH: workspace, PM_AUTHOR: author ?? undefined } });
}

/** Prove attribution through CLI dispatch and the persisted controller in a non-Git project. */
test('real host writing commands use the option, environment, then project author', async t => {
  const { root, workspace, client } = await tracker(t);
  await installExtension(workspace);
  await writeRlmSettings(workspace, { endpoint: 'http://127.0.0.1:9' }, 'rlm-test');
  const settingsFile = join(workspace, 'settings.json');
  const settings = JSON.parse(await readFile(settingsFile, 'utf8'));
  const plan = ['adaptive', 'Summarize the task', '--structure', '[{"name":"summary","question":"What does it say?"}]', '--budget-tokens', '0', '--json'];
  for (const [defaultAuthor, environment, option, expected] of [
    ['agent-a', null, [], 'agent-a'],
    ['agent-a', 'environment-agent', [], 'environment-agent'],
    ['agent-a', 'environment-agent', ['--author', 'explicit-agent'], 'explicit-agent'],
    ['harness:codex', null, [], 'harness:codex'],
    ['', null, [], 'pm-rlm'],
  ] as const) {
    await writeFile(settingsFile, JSON.stringify({ ...settings, author_default: defaultAuthor }));
    const result = cli(root, workspace, [...plan, ...option], environment);
    assert.equal(result.status, 0, result.stderr);
    const receipt = JSON.parse(result.stdout);
    assert.equal(receipt.budget.charged, 0);
    assert.equal(receipt.calls, 0);
    assert.equal(receipt.model_outcome, 'plan_only');
    const { items } = await client.listAllComplete();
    assert.equal(items.find(item => item.id === receipt.run)?.author, expected);
  }
});

/** Drive the real host asynchronously while the local provider serves requests. */
test('adaptive transport errors, timeouts and provider refusals exit 2 with the full stdout receipt', async t => {
  const { root, workspace, client } = await tracker(t);
  await installExtension(workspace);
  let mode = 'transport';
  let requests = 0;
  const { endpoint } = await httpFixture(t, (request, response) => {
    requests++;
    if (mode === 'timeout') return;
    if (mode === 'transport') { request.socket.destroy(); return; }
    response.end(JSON.stringify({ choices: [{ message: { content: null, refusal: 'Synthetic private refusal text' } }] }));
  });
  const structure = JSON.stringify([{ name: 'summary', question: 'What does it say?' }]);
  for (const [failure, json] of [['transport', true], ['timeout', false], ['refusal', true]] as const) {
    mode = failure;
    await writeRlmSettings(workspace, { endpoint, adapter: failure === 'refusal' ? 'openai' : 'ollama', key_env: 'RLM_TEST_REFUSAL_KEY', timeout_ms: 500 }, 'rlm-test');
    const args = ['rlm', 'adaptive', 'Summarize the task', '--structure', structure, '--budget-tokens', '50000', ...(json ? ['--json'] : [])];
    const env = { ...process.env, PM_PATH: workspace, PM_AUTHOR: 'rlm-test', RLM_TEST_REFUSAL_KEY: 'synthetic-test-credential' };
    const { status, stdout, stderr } = await new Promise<{ status: unknown; stdout: string; stderr: string }>(resolve => {
      execFile(process.execPath, [cliEntry, ...args], { cwd: root, env }, (error, stdout, stderr) => resolve({ status: error?.code ?? 0, stdout, stderr }));
    });
    assert.equal(status, 2, `${failure}: ${stderr}`);
    const receipt = (json ? JSON.parse(stdout) : decodeToon(stdout)) as RlmAdaptiveResult & { exit_code: number };
    assert.equal(receipt.exit_code, 2);
    assert.equal(receipt.status, 'partial');
    assert.equal(receipt.stop_reason, 'child_failure');
    assert.equal(receipt.model_outcome, 'failed');
    assert.equal(receipt.children[0].refusal, 'model');
    assert.equal(receipt.components[0].refusal, 'model');
    assert.doesNotMatch(stdout + stderr, /Synthetic private refusal text|synthetic-test-credential/);
    const comments = await client.comments(receipt.run);
    const saved = comments.comments.find(entry => entry.text.startsWith('RLM adaptive result:\n'))!;
    assert.deepEqual(receipt, { ...JSON.parse(saved.text.split('\n')[1]), exit_code: 2 });
  }
  assert.equal(requests, 3);
});

/** Exercise native dispatch with the same child refusal and two different parent outcomes. */
test('adaptive nested model failures distinguish incomplete answers from recovered answers', async t => {
  const { workspace, client } = await tracker(t);
  const item = (await client.create({ title: 'Source title' })).item;
  let recover = false;
  const { endpoint } = await httpFixture(t, async (request, response) => {
    const body = await requestBody(request);
    const { depth, transcript } = JSON.parse(String(body.prompt).split('\n').at(-1)!) as { depth: number; transcript: { observation: { data?: { digest: string } } }[] };
    if (depth > 0) { response.writeHead(503).end(); return; }
    const witness = transcript[1]?.observation.data;
    const action = transcript.length === 0 ? { action: 'spawn', subgoal: 'Nested question', slice: { fragments: [], estimated_tokens: 2 } }
      : recover && witness === undefined ? { action: 'witness', id: item.id, start: 0, end: 15 }
        : { action: 'answer', components: [{ component: 'summary', status: recover ? 'supported' : 'unknown', answer: recover ? 'Source title' : '', reason: recover ? '' : 'Unavailable', witnesses: witness === undefined ? [] : [{ step: 1, digest: witness.digest }] }] };
    response.end(JSON.stringify({ response: JSON.stringify(action), prompt_eval_count: 50, eval_count: 20 }));
  });
  await writeRlmSettings(workspace, { endpoint }, 'rlm-test');
  const activation = await activateExtensionForTest(extension, { capabilities: ['commands', 'schema'] });
  for (const supported of [false, true]) {
    recover = supported;
    const result = await runRegisteredCommandForTest(activation.commands, { command: 'rlm adaptive', args: ['Summarize the task'], options: { structure: '[{"name":"summary","question":"What does it say?"}]', budgetTokens: '50000', scope: JSON.stringify({ ids: [item.id] }) }, pmRoot: workspace });
    const receipt = result.result as RlmAdaptiveResult;
    assert.equal(result.handled, true);
    assert.equal(result.exitCode, supported ? undefined : 2);
    assert.equal(receipt.status, supported ? 'complete' : 'partial');
    assert.equal(receipt.model_outcome, supported ? 'recovered' : 'failed');
    assert.equal(receipt.children[0].calls, 2);
    assert.equal(receipt.components[0].status, supported ? 'supported' : 'unknown');
  }
});
/** Verify extension metadata and host-produced TOON/JSON command rendering. */
test('real host tree and replay commands emit native TOON and JSON', async t => {
  const { workspace, root } = await tracker(t);
  await installExtension(workspace);
  const run = await runRlm('Host output', { workspace, model: new ScriptedModel(() => '{"action":"finish","answer":"host"}'), author: 'rlm-test' });
  const json = cli(root, workspace, ['tree', run.run, '--json']);
  assert.equal(json.status, 0, json.stderr);
  assert.equal(JSON.parse(json.stdout).calls.length, 1);
  assert.equal(JSON.parse(json.stdout).token_usage, 'reported_or_estimated');
  const toon = cli(root, workspace, ['tree', run.run]);
  assert.equal(toon.status, 0, toon.stderr);
  const decoded = decodeToon(toon.stdout) as { calls: { depth: number }[] };
  assert.equal(decoded.calls[0].depth, 0);
  const replay = cli(root, workspace, ['replay', run.run, '--json']);
  assert.equal(replay.status, 0, replay.stderr); assert.equal(JSON.parse(replay.stdout).answer, 'host');
  const activation = await activateExtensionForTest(extension, { capabilities: ['commands', 'schema'] });
  assert.equal(activation.failed.length, 0);
});

/** Command validation maps expected failures to documented process exit codes. */
test('command dispatcher rejects invalid inputs, unknown names and over-budget runs', async t => {
  const { workspace } = await tracker(t);
  const context = { command: 'rlm run', pm_root: workspace, args: ['question'], options: {}, global: { author: 'rlm-test' } } as CommandHandlerContext;
  await assert.rejects(runCommand('unknown', context), { exitCode: 2 });
  await assert.rejects(runCommand('tree', { ...context, args: [] }), { exitCode: 2 });
  await assert.rejects(runCommand('run', { ...context, options: { scope: '{' } }), { exitCode: 2 });
  await assert.rejects(runCommand('run', { ...context, options: { model: 'local', maxDepth: '0', maxCalls: '1', budgetTokens: '1', scope: '{}' } }), { exitCode: 3 });
  await assert.rejects(runCommand('resume', { ...context, args: ['absent'] }), { exitCode: 2 });
});

/** Successful native dispatch uses saved SDK settings and the actual Ollama wire format. */
test('run, resume and full tree dispatch share configured real HTTP execution', async t => {
  const { workspace } = await tracker(t);
  const { endpoint } = await httpFixture(t, (_request, response) => { response.end(JSON.stringify({ response: '{"action":"finish","answer":"configured"}', prompt_eval_count: 20, eval_count: 5 })); });
  await writeRlmSettings(workspace, { endpoint: endpoint }, 'rlm-test');
  const ctx = { command: 'rlm run', pm_root: workspace, args: ['configured question'], options: { maxDepth: '1', maxCalls: '2', budgetTokens: '30000', model: 'http-test' }, global: { author: 'rlm-test' } } as CommandHandlerContext;
  const run = await runCommand('run', ctx);
  assert.equal(run.answer, 'configured');
  assert.equal((await runCommand('resume', { ...ctx, args: [String(run.run)] })).answer, 'configured');
  assert.ok('state' in await runCommand('tree', { ...ctx, args: [String(run.run)], options: { full: true } }));
});

/** Unexpected SDK mutation failures remain usage errors and never expose internal diagnostics. */
test('command dispatcher sanitizes real checkpoint write failures with exit code 2', async t => {
  const { workspace, client } = await tracker(t);
  let injected = false;
  const { endpoint } = await httpFixture(t, async (_request, response) => {
    const root = (await client.listAllComplete()).items.find(item => item.tags.includes('rlm:call'))!;
    const path = getHistoryPath(workspace, root.id);
    await rm(path); await mkdir(path);
    injected = true;
    response.end(JSON.stringify({ response: '{"action":"finish","answer":"cannot persist"}', prompt_eval_count: 20, eval_count: 5 }));
  });
  await writeRlmSettings(workspace, { endpoint }, 'rlm-test');
  const context = { command: 'rlm run', pm_root: workspace, args: ['write failure'], options: {}, global: { author: 'rlm-test' } } as CommandHandlerContext;
  await assert.rejects(runCommand('run', context), { exitCode: 2, message: 'rlm invalid: Command failed; check inputs and tracker integrity' });
  assert.equal(injected, true);
});
