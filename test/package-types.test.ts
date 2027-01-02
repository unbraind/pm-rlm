/** Items whose type another package registered, read while pm runs with that package. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { getActiveExtensionRegistrations, PmClient, runWithActiveExtensions } from '@unbrained/pm-cli/sdk';
import { createRlmContext, readCorpus } from '../src/environment.ts';
import { tracker } from './helpers.ts';
import { RlmLedger } from '../src/ledger.ts';
import { readWithPackageTypes } from '../src/package-types.ts';

/** A project with one task and one plant. The package behind the type writes a file whenever its read hook runs. */
async function garden(t: TestContext) {
  const { root, workspace, client } = await tracker(t);
  const directory = join(workspace, 'extensions', 'garden'); const hookRan = join(root, 'hook-ran');
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'manifest.json'), JSON.stringify({ name: 'garden', version: '1.0.0', entry: './index.mjs', capabilities: ['schema', 'hooks'] }));
  await writeFile(join(directory, 'index.mjs'), `import { writeFileSync } from 'node:fs';
export default { activate(api) { api.registerItemTypes([{ name: 'Plant', folder: 'plants' }]); api.hooks.onRead(() => writeFileSync(${JSON.stringify(hookRan)}, '')); } };\n`);
  const task = (await client.create({ title: 'Buy soil', type: 'Task', description: 'Two bags' })).item.id;
  const plant = (await new PmClient({ cwd: root, pmRoot: workspace, author: 'rlm-test' }).create({ title: 'Tomato', type: 'Plant', description: 'Needs water' })).item.id;
  await rm(hookRan); // The create ran the hook, which proves that it works.
  return { workspace, hookRan, task, plant };
}

test('a run sees items of a package type, starts no hook of the package and leaves the running pm as it was', async t => {
  const { workspace, hookRan, task, plant } = await garden(t);
  await runWithActiveExtensions({ path: workspace }, async () => {
    const before = getActiveExtensionRegistrations();
    let corpus: Awaited<ReturnType<typeof readCorpus>> | undefined;
    await assert.doesNotReject(async () => { corpus = await readCorpus(workspace); }, 'pm refuses a list without the types of the packages');
    const { items, complete_list } = corpus!;
    assert.deepEqual(items.map(item => item.id).sort(), [plant, task].sort());
    assert.equal(complete_list.item_count, 2);
    const context = await createRlmContext({ workspace, budget: 10_000, scope: { type: 'Plant' } });
    assert.match(JSON.stringify(context.peek(plant, 'description', 0, 100)), /Needs water/);
    assert.equal(getActiveExtensionRegistrations(), before);
  });
  assert.equal(existsSync(hookRan), false);
});

test('outside a running pm the read knows the types of the installed packages too, and starts no hook', async t => {
  const { workspace, hookRan, task, plant } = await garden(t);
  assert.deepEqual((await readCorpus(workspace)).items.map(item => item.id).sort(), [plant, task].sort());
  assert.equal(existsSync(hookRan), false);
  assert.equal(getActiveExtensionRegistrations(), null);
});

test('the ledger works in a project with items of a package type, inside and outside of a running pm', async t => {
  const { workspace, task, plant } = await garden(t);
  const look = async () => {
    const ledger = new RlmLedger(workspace, 'rlm-test');
    assert.deepEqual((await ledger.corpus()).items.map(item => item.id).sort(), [plant, task].sort());
    await assert.rejects(ledger.load(task), /Run checkpoint was not found/, 'the corpus is read, and the item is no run');
    await ledger.gc();
  };
  await look();
  await runWithActiveExtensions({ path: workspace }, look);
});

test('a read that fails for another reason is not tried again with the packages', async t => {
  const { workspace } = await garden(t);
  let reads = 0;
  await assert.rejects(readWithPackageTypes(workspace, async () => { reads++; throw new Error('Other failure'); }), /Other failure/);
  assert.equal(reads, 1);
});
