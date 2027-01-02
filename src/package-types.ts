import { createEmptyExtensionRegistrationRegistry, getActiveExtensionRegistrations, PmClient, runWithActiveExtensions, setActiveExtensionRegistrations } from '@unbrained/pm-cli/sdk';

/**
 * Read a project with the item types of all installed packages and nothing else of them.
 *
 * A client without extensions does not know an item whose type comes from a package, and pm
 * refuses such a list. The read runs in a scope of its own, so it starts no read hook of
 * another package, and the running pm keeps its packages. Outside a running pm the installed
 * packages are loaded for their types, but only when the project has an item of such a type.
 */
export async function readWithPackageTypes<T>(pmRoot: string, read: (client: PmClient) => Promise<T>): Promise<T> {
  const host = getActiveExtensionRegistrations();
  if (host === null) {
    try { return await read(new PmClient({ pmRoot, noExtensions: true })); }
    catch (error) { if ((error as { code?: unknown }).code !== 'list_source_incomplete') throw error; }
  }
  const itemTypes = host === null ? await runWithActiveExtensions({ path: pmRoot }, async () => getActiveExtensionRegistrations()!.item_types) : host.item_types;
  return runWithActiveExtensions({ path: pmRoot, noExtensions: true }, async () => {
    setActiveExtensionRegistrations({ ...createEmptyExtensionRegistrationRegistry(), item_types: itemTypes });
    return read(PmClient.forActiveExtensionHost({ pmRoot, noExtensions: true }));
  });
}
