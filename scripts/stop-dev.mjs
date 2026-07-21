import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pidFile = path.join(root, '.dev-server.pid');

function stopAstro() {
  const result = spawnSync('pnpm', ['-s', 'astro', 'dev', 'stop'], {
    cwd: path.join(root, 'apps/website'),
    stdio: 'inherit',
  });
  return result.status === 0;
}

async function stopByPid() {
  if (!existsSync(pidFile)) {
    return false;
  }

  const pid = Number(readFileSync(pidFile, 'utf8').trim());
  unlinkSync(pidFile);

  if (!pid || Number.isNaN(pid)) {
    return false;
  }

  try {
    process.kill(pid, 'SIGINT');
    console.log(`Stopping dev server (PID ${pid})…`);

    for (let attempt = 0; attempt < 20; attempt += 1) {
      try {
        process.kill(pid, 0);
        await sleep(250);
      } catch {
        console.log('Dev server stopped.');
        return true;
      }
    }

    process.kill(pid, 'SIGTERM');
    await sleep(500);
    console.log('Dev server stopped.');
    return true;
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 'ESRCH'
    ) {
      console.log('Dev server is not running.');
      return true;
    }
    throw error;
  }
}

const astroStopped = stopAstro();
const turboStopped = await stopByPid();

if (!astroStopped && !turboStopped) {
  console.log('No dev server found.');
  console.log('If dev is running in a terminal, press Ctrl+C there.');
}
