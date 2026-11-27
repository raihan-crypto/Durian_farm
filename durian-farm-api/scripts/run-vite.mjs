import { execFileSync, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const viteBin = resolve(projectRoot, 'node_modules/vite/bin/vite.js');
const viteArgs = process.argv.slice(2);

/**
 * When `php artisan dev` runs via an x86_64 PHP binary (e.g. MAMP/XAMPP under Rosetta 2)
 * on Apple Silicon, macOS inherits x86_64 into the universal `node` binary even though
 * `node_modules` contains native `darwin-arm64` bindings (Rolldown, Tailwind Oxide, LightningCSS).
 * Detect that mismatch and re-launch Vite natively with `arch -arm64`.
 */
function shouldRelaunchArm64() {
    if (process.platform !== 'darwin' || process.arch !== 'x64') {
        return false;
    }

    const hasArm64Binding = existsSync(
        resolve(projectRoot, 'node_modules/@rolldown/binding-darwin-arm64'),
    );
    const hasX64Binding = existsSync(
        resolve(projectRoot, 'node_modules/@rolldown/binding-darwin-x64'),
    );

    if (!hasArm64Binding || hasX64Binding) {
        return false;
    }

    try {
        const translated = execFileSync('sysctl', ['-in', 'sysctl.proc_translated'], {
            encoding: 'utf8',
        }).trim();
        return translated === '1';
    } catch {
        return false;
    }
}

const command = shouldRelaunchArm64() ? '/usr/bin/arch' : process.execPath;
const args = shouldRelaunchArm64()
    ? ['-arm64', process.execPath, viteBin, ...viteArgs]
    : [viteBin, ...viteArgs];

const child = spawn(command, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
});

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => {
        if (!child.killed) {
            child.kill(signal);
        }
    });
}

child.on('exit', (code, signal) => {
    if (signal) {
        process.kill(process.pid, signal);
        return;
    }
    process.exit(code ?? 0);
});
