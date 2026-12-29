import { createEmptyExtensionRegistrationRegistry, getActiveExtensionRegistrations, PmClient, runWithActiveExtensions, setActiveExtensionRegistrations } from '@unbrained/pm-cli/sdk';

/**
 * Read a project with the item types of all installed packages and nothing else of them.
 *
 * A client without extensions leaves out every item whose type comes from a package, and
 * still calls the list complete. The read runs in a scope of its own, so it starts no read
 * hook of another package, and the running pm keeps its packages. Outside a running pm
 * there are no packages, and only the types of pm and of the project are known.
 */
export async function readWithPackageTypes<T>(pmRoot: string, read: (client: PmClient) => Promise<T>): Promise<T> {
  const host = getActiveExtensionRegistrations();
  if (host === null) return read(new PmClient({ pmRoot, noExtensions: true }));
  return runWithActiveExtensions({ path: pmRoot, noExtensions: true }, async () => {
    setActiveExtensionRegistrations({ ...createEmptyExtensionRegistrationRegistry(), item_types: host.item_types });
    return read(PmClient.forActiveExtensionHost({ pmRoot, noExtensions: true }));
  });
}
