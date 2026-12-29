/** Behavioral revert proofs: each removed invariant must make its regression fail. */
import { assertChildCompleted, assertRegression, replaceFixed, testTimeout } from './revert-source.ts';
import { testEnvironment } from '../scripts/environment.ts';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const mutations = [
  {"name": "observation privacy before persistence", "file": "src/engine.ts", "before": "    assertLedgerPrivacy(observation, this.ledger.workspace, state.settings.key_env);", "after": "", "test": "test/round6.test.ts", "pattern": "^historical private observations"} ,
  {"name": "format-neutral evaluation questions", "file": "test/eval-questions.ts", "before": "candidates.push({ question, answer: String(answer), scope: {} });", "after": "candidates.push({ question: question + ' Answer only the integer or id.', answer: String(answer), scope: {} });", "test": "test/round2.test.ts", "pattern": "^seeded eval"} ,
  {"name": "historical cloud invalidation notice", "file": "test/eval-metrics.ts", "before": "export const CLOUD_EVAL_INVALIDATION = \"**Invalidated by an instruction conflict.** The recorded questions requested a bare integer or id while both arms required JSON, so correct bare answers could be scored wrong; these numbers are retained for history and require a new measurement before interpretation.\";", "after": "export const CLOUD_EVAL_INVALIDATION = '';", "test": "test/round4.test.ts", "pattern": "^eval report"} ,
  { name: 'fatal child evidence mutation boundary', file: 'src/ledger.ts', before: "await this.mutate(() => this.client.comments(call.id, { add: call.failure === undefined ? `RLM result:\\n${call.result}` : `RLM refusal:\\n${JSON.stringify(call.failure)}`, ifAbsent: true }));", after: "await sdkRead(() => this.mutate(() => this.client.comments(call.id, { add: call.failure === undefined ? `RLM result:\\n${call.result}` : `RLM refusal:\\n${JSON.stringify(call.failure)}`, ifAbsent: true })));", test: 'test/round5.test.ts', pattern: '^failed child evidence' },
  { name: 'CLI unexpected error sanitization', file: 'src/commands.ts', before: "error instanceof RlmError ? error.message + (remedy === undefined ? '' : '; remedy: ' + remedy) : 'Command failed; check inputs and tracker integrity'", after: "error instanceof Error ? error.message : 'Unexpected failure'", test: 'test/commands.test.ts', pattern: '^command dispatcher sanitizes' },
  { name: 'SDK read error conversion', file: 'src/errors.ts', before: "    throw new RlmError('incomplete', 'Workspace data could not be read completely');", after: '    throw error;', test: 'test/round5.test.ts', pattern: '^SDK read boundaries' },
  { name: 'history SDK read boundary', file: 'src/environment.ts', before: `    const entries = await sdkRead(async () => {
      const history = await readHistoryEntries(getHistoryPath(this.workspace, id), id);
      if (history.length === 0 || !verifyHistoryEntries(history).ok) throw new RlmError('incomplete', 'History chain is missing or invalid');
      return history;
    });`, after: `    const entries = await readHistoryEntries(getHistoryPath(this.workspace, id), id);
    if (entries.length === 0 || !verifyHistoryEntries(entries).ok) throw new RlmError('incomplete', 'History chain is missing or invalid');`, test: 'test/round5.test.ts', pattern: '^malformed child history' },
  { name: 'certified corpus SDK boundary', file: 'src/environment.ts', before: 'sdkRead(async () => certifiedRlmCorpus(await readWithPackageTypes(workspace, client => client.listAllComplete({ includeBody: true }))))', after: 'certifiedRlmCorpus(await readWithPackageTypes(workspace, client => client.listAllComplete({ includeBody: true })))', test: 'test/round5.test.ts', pattern: '^SDK read boundaries' },
  { name: 'item types of other packages', file: 'src/package-types.ts', before: 'item_types: host.item_types', after: 'item_types: []', test: 'test/package-types.test.ts', pattern: '^a run sees items' },
  { name: 'settings SDK boundary', file: 'src/settings.ts', before: "    throw new RlmError('incomplete', 'Workspace data could not be read completely');", after: '    throw error;', test: 'test/settings-sections.test.ts', pattern: '^RLM reads and writes preserve typed' },
  { name: 'CLI usage exit codes', file: 'src/commands.ts', before: "? 3 : 2", after: '? 3 : 1', test: 'test/commands.test.ts', pattern: '^command dispatcher' },
  { name: 'report token measurement provenance', file: 'test/eval-report.ts', before: 'model usage is reported-or-estimated; per-response provenance was not retained', after: 'only recorded provider usage counted', test: 'test/round4.test.ts', pattern: '^eval report' },
  { name: 'report token table provenance', file: 'test/eval-report.ts', before: 'Reported-or-estimated model tokens / question', after: 'Provider tokens / question', test: 'test/round4.test.ts', pattern: '^eval report' },
  { name: 'host token usage provenance', file: 'src/engine.ts', before: "return full ? { state, token_usage: 'reported_or_estimated' } : { run, token_usage: 'reported_or_estimated', calls:", after: 'return full ? { state } : { run, calls:', test: 'test/commands.test.ts', pattern: '^real host tree' },
  ...['npm', 'bun'].map(manager => ({ name: `packed ${manager} dispatch`, file: 'src/commands.ts', before: "if (command === 'tree') return await treeRlm(ctx.pm_root, argument, ctx.options.full === true);", after: "if (command === 'tree') throw new RlmError('invalid', 'Tree dispatch disabled');", build: true, test: 'test/install.acceptance.ts', pattern: `^packed ${manager} consumer` })),
  { name: 'absolute identity path boundary', file: 'scripts/identity-gate.ts', before: String.raw`(?<!\w)`, after: '', test: 'test/tooling.test.ts', pattern: '^identity privacy distinguishes' },
  { name: 'case-insensitive recovery environment', file: 'scripts/environment.ts', before: '!/^NODE_TEST_CONTEXT$/i.test(key)', after: '!/^NODE_TEST_CONTEXT$/.test(key)', test: 'test/round4.test.ts', pattern: '^test environment' },
  { name: 'case-insensitive Git environment', file: 'scripts/environment.ts', before: '!/^GIT_/i.test(key)', after: '!/^GIT_/.test(key)', test: 'test/round4.test.ts', pattern: '^Git environment' },
  { name: 'case-insensitive npm environment', file: 'scripts/environment.ts', before: '!/^npm_config_(allow_scripts|userconfig)$/i.test(key)', after: '!/^npm_config_(allow_scripts|userconfig)$/.test(key)', test: 'test/round4.test.ts', pattern: '^npm environment' },
  { name: 'case-insensitive coverage environment', file: 'scripts/coverage-gate.ts', before: '/^NODE_V8_COVERAGE$/i.test(key)', after: '/^NODE_V8_COVERAGE$/.test(key)', test: 'test/tooling.test.ts', pattern: '^coverage subprocess' },
  { name: 'strict CLI numeric operands', file: 'src/commands.ts', before: 'numericOperand(ctx.options[option], `--${option}`)', after: 'Number(String(ctx.options[option]))', test: 'test/round4.test.ts', pattern: '^all CLI operands' },
  { name: 'nonblank CLI string operands', file: 'src/commands.ts', before: "if (typeof value !== 'string' || value.trim().length === 0) throw new RlmError('invalid', `${name} needs one value that is not empty`);", after: "if (typeof value !== 'string') throw new RlmError('invalid', `${name} needs one value that is not empty`);", test: 'test/round4.test.ts', pattern: '^all CLI operands' },
  { name: 'nonblank quality root operands', file: 'scripts/main-invocation.ts', before: 'argument !== undefined && argument.trim().length === 0', after: 'false', test: 'test/tooling.test.ts', pattern: '^quality CLI' },
  { name: 'root ancestor privacy exclusion', file: 'src/errors.ts', before: 'if (paths.dirname(grandparent) !== grandparent) needles.push', after: 'needles.push', test: 'test/round4.test.ts', pattern: '^privacy skips' },
  { name: 'portable Windows privacy needles', file: 'src/errors.ts', before: 'if (paths === win32) {', after: 'if (false) {', test: 'test/round4.test.ts', pattern: '^privacy skips' },
  { name: 'portable identity privacy matcher', file: 'scripts/identity-gate.ts', before: String.raw`/(?<!\w)(?:[\\/](?:home|Users)[\\/]|[\\/]root(?:[\\/]|\b))/i.test(line)`, after: String.raw`/\/(?:home|Users)\/|\/(?:root)(?:\/|\b)|[A-Za-z]:[\\/]Users[\\/]/.test(line)`, test: 'test/tooling.test.ts', pattern: '^identity privacy' },
  { name: 'marker-based report replacement', file: 'test/eval-report.ts', before: 'readme.indexOf(startMarker)', after: "readme.indexOf('The following measurements are **historical')", test: 'test/round4.test.ts', pattern: '^eval report' },
  { name: 'twenty-step actual settlement', file: 'src/ledger.ts', before: '  state.reserved_tokens -= step.reserved - actual;', after: '', test: 'test/settlement.test.ts', pattern: '^twenty sequential' },
  { name: 'pending SIGKILL settlement', file: 'src/ledger.ts', before: '  state.reserved_tokens -= step.reserved - actual;', after: '', test: 'test/settlement.test.ts', pattern: '^pre-response SIGKILL' },
  { name: 'empty response checkpoint (#5)', file: 'src/ledger.ts', before: "            if (typeof response.text !== 'string') throw new Error('Invalid response text');", after: '            text(response.text);', test: 'test/empty-response.test.ts', pattern: '^empty model' },
  { name: 'interrupted empty response (#5)', file: 'src/ledger.ts', before: "            if (typeof response.text !== 'string') throw new Error('Invalid response text');", after: '            text(response.text);', test: 'test/empty-response.test.ts', pattern: '^empty response interruption' },
  { name: 'endpoint redirect rejection', file: 'src/adapters.ts', before: ", redirect: 'error'", after: '', test: 'test/round3.test.ts', pattern: '^model endpoints reject' },
  { name: 'rejected body cancellation', file: 'src/adapters.ts', before: '        await response.body?.cancel();', after: '', test: 'test/round3.test.ts', pattern: '^non-OK streaming' },
  { name: 'typed missing spawn observation', file: 'src/engine.ts', before: "  if (typeof step.observation !== 'object' || step.observation === null || typeof (step.observation as { result?: unknown }).result !== 'string') throw new RlmError('replay', 'Recorded spawn step has no completed observation');", after: '', test: 'test/round3.test.ts', pattern: '^replay refuses absent' },
  { name: 'Git replacement isolation', file: 'test/live.ts', before: ", GIT_NO_REPLACE_OBJECTS: '1'", after: '', test: 'test/eval-source.test.ts', pattern: '^eval copies' },
  { name: 'checkpoint call validation', file: 'src/ledger.ts', before: '      for (const entry of decoded.calls) {', after: '      for (const entry of []) {', test: 'test/round2.test.ts', pattern: '^checkpoint validation' },
  { name: 'bounded response body', file: 'src/adapters.ts', before: "        if (size > limit) throw new RlmError('model', 'Model response exceeds byte allowance');", after: '', test: 'test/round2.test.ts', pattern: '^bounded HTTP' },
  { name: 'scope syntax diagnosis', file: 'src/commands.ts', before: "if (error instanceof SyntaxError) throw new RlmError('invalid', 'Invalid --scope JSON'); ", after: '', test: 'test/round2.test.ts', pattern: '^malformed scope' },
  { name: 'escaped privacy needles', file: 'src/errors.ts', before: ' || serialized.includes(JSON.stringify(needle).slice(1, -1))', after: '', test: 'test/round2.test.ts', pattern: '^privacy rejects JSON' },
  { name: 'checkpoint settings validation', file: 'src/ledger.ts', before: '      validateRlmSettings(decoded.settings);', after: '', test: 'test/round2.test.ts', pattern: '^checkpoint validation' },
  { name: 'HTTPS credential transport', file: 'src/settings.ts', before: "  if (config.adapter === 'openai' && url.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw new RlmError('invalid', 'Remote OpenAI endpoints require HTTPS');", after: '', test: 'test/round2.test.ts', pattern: '^remote OpenAI' },
  { name: 'verified archive paths', file: 'test/live.ts', before: "  if (extracted.length !== manifest.length) throw new RlmError('invalid', 'Public archive paths differ from verified revision');", after: '', test: 'test/eval-source.test.ts', pattern: '^eval copies' },
  { name: 'verified archive bytes', file: 'test/live.ts', before: "!(await readFile(path)).equals(expected)", after: 'false', test: 'test/eval-source.test.ts', pattern: '^eval copies' },
  { name: 'seeded answer frequency cap', file: 'test/eval-questions.ts', before: "if (!chosen.includes(task) && (histogram.get(task.answer) ?? 0) < 2)", after: 'if (!chosen.includes(task))', test: 'test/round2.test.ts', pattern: '^seeded eval' },
  { name: 'eval calibrated limits', file: 'test/live.ts', before: 'context_tokens: 131072, output_tokens: 512, budget_tokens: 300000, ', after: '', test: 'test/eval.test.ts', pattern: '^eval pins' },
  { name: 'terminal child refusal (#4)', file: 'src/engine.ts', before: 'call.failure = failure;', after: 'void error.code;', test: 'test/review.test.ts', pattern: '^terminal child model' },
  { name: 'projected observation guard', file: 'src/engine.ts', before: "    if (estimateTokens(this.prompt(call, observation)) + state.settings.output_tokens > state.settings.context_tokens) throw new RlmError('budget', 'Observation does not fit the next model prompt');", after: '', test: 'test/review.test.ts', pattern: '^oversized read' },
  { name: 'scoped privacy', file: 'src/engine.ts', before: 'assertLedgerPrivacy({ question, items: snapshot, settings }', after: 'assertLedgerPrivacy({ question, items: corpus.items, settings }', test: 'test/review.test.ts', pattern: '^privacy applies' },
  { name: 'budget reserver', file: 'src/ledger.ts', before: "  if (charge > state.settings.budget_tokens - state.reserved_tokens) throw new RlmError('budget', 'Model step exceeds remaining run budget');", after: '', test: 'test/recovery.test.ts', pattern: '^model reservation' },
  { name: 'resume by digest', file: 'src/engine.ts', before: 'let call = prepareSpawn(state, parent, subgoal, slice);', after: 'let call: RlmCall | undefined = undefined;', test: 'test/recovery.test.ts', pattern: '^SIGKILL' },
  { name: 'partitioner', file: 'src/environment.ts', before: 'if (estimateTokens([...fragments, candidate]) <= maxTokens) low = size;', after: 'if (true) low = size;', test: 'test/core.test.ts', pattern: '^partition slices' },
];
/** Rebuild only proofs whose consumers load the compiled tarball, restoring that build too. */
function buildPackage(): void {
  const child = spawnSync('npm', ['run', 'build'], { env: testEnvironment(process.env), encoding: 'utf8', timeout: testTimeout(120000) });
  assertChildCompleted(child, testTimeout(120000));
  assert.equal(child.status, 0, child.stdout + child.stderr);
}
for (const mutation of mutations) {
  const original = readFileSync(mutation.file, 'utf8');
  const hash = createHash('sha256').update(original).digest('hex');
  try {
    writeFileSync(mutation.file, replaceFixed(original, mutation.before, mutation.after, mutation.name));
    if ('build' in mutation && mutation.build) buildPackage();
    assertRegression(mutation.test, mutation.pattern, 300000);
    console.log(`${mutation.name}: regression failed with invariant removed (exit 1)`);
  } finally {
    writeFileSync(mutation.file, original);
    assert.equal(createHash('sha256').update(readFileSync(mutation.file)).digest('hex'), hash);
    if ('build' in mutation && mutation.build) buildPackage();
  }
}
console.log(`${mutations.length}/${mutations.length} behavioral revert proofs; original source bytes restored`);
