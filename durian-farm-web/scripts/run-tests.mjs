import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const tempDir = mkdtempSync(join(tmpdir(), 'durian-farm-web-tests-'));
const outFile = join(tempDir, 'auth-401-lifecycle.test.mjs');

try {
  await build({
    entryPoints: [resolve('tests/auth-401-lifecycle.test.ts')],
    outfile: outFile,
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    external: ['node:*'],
  });

  const result = spawnSync(process.execPath, ['--test', outFile], {
    stdio: 'inherit',
  });

  process.exitCode = result.status ?? 1;
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
