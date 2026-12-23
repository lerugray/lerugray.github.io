// Shared by the scripts/dunnigan-*.mjs commands: how the data file is written, and how a
// command stops with one plain sentence.
import { renameSync, writeFileSync } from 'node:fs';
import { CatalogError, catalogPath, parseCatalog } from '../src/lib/dunnigan-catalog.mjs';

/** Checks the catalog first, so a command can never leave a data file the build refuses. */
export function saveCatalog(catalog, path = catalogPath()) {
  const checked = parseCatalog(catalog);
  const draft = `${path}.new`;
  writeFileSync(draft, `${JSON.stringify(checked, null, 2)}\n`);
  renameSync(draft, path);
}

export async function runCommand(main) {
  try {
    await main();
  } catch (error) {
    const usage = String(error?.code ?? '').startsWith('ERR_PARSE_ARGS');
    if (!(error instanceof CatalogError) && !usage) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
