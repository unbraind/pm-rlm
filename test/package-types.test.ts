/** Items whose type another package registered, read while pm runs with that package. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { getActiveExtensionRegistrations, PmClient, runWithActiveExtensions } from '@unbrained/pm-cli/sdk';
import { createRlmContext, readCorpus } from '../src/environment.ts';
import { tracker } from './helpers.ts';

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
