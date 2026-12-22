import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, realpath, rename, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { parseArgs } from 'node:util';
import mongoose from 'mongoose';

const DATABASES = { development: 'mokshith-dev', test: 'mokshith-test' };
const CONFIRM_RESTORE = 'RESTORE_TO_EMPTY_DATABASE';

async function runTool(command, args, archive) {
  const child = spawn(command, args, { stdio: ['ignore', archive ? 'pipe' : 'ignore', 'inherit'] });
  const completion = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', code => code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`)));
  });
  if (!archive) return completion;
  const results = await Promise.allSettled([
    completion,
    pipeline(child.stdout, createWriteStream(archive, { flags: 'wx', mode: 0o600 })),
  ]);
  const failure = results.find(result => result.status === 'rejected');
  if (failure) throw failure.reason;
}

async function assertEmptyDatabase(uri, name) {
  const connection = await mongoose.createConnection(uri, {
    dbName: name,
    serverSelectionTimeoutMS: 5000,
  }).asPromise();
  try {
    if ((await connection.db.listCollections({}, { nameOnly: true }).toArray()).length) {
      throw new Error('Restore target already contains collections');
    }
  } finally {
    await connection.close();
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      environment: { type: 'string' }, archive: { type: 'string' },
      target: { type: 'string' }, confirm: { type: 'string' },
    },
  });
  const [action] = positionals;
  const db = Object.hasOwn(DATABASES, values.environment) && DATABASES[values.environment];
  if (!db || positionals.length !== 1 || !['dump', 'restore'].includes(action)) {
    throw new Error('Use dump or restore with --environment development or test');
  }
  if (process.env.NODE_ENV === 'production') throw new Error('Local backup utility cannot run in production');
  const uri = process.env.DAILYDROPP_BACKUP_URI;
  // Allow only a direct, unauthenticated loopback fixture with the exact environment database.
  const match = /^mongodb:\/\/127\.0\.0\.1:(\d{1,5})\/([a-z-]+)$/.exec(uri || '');
  if (!match || match[2] !== db || Number(match[1]) < 1 || Number(match[1]) > 65535) {
    throw new Error('DAILYDROPP_BACKUP_URI must select the named environment database on a loopback port');
  }
  const workingDirectory = await realpath(process.cwd());
  const output = path.join(workingDirectory, 'backups');
  await mkdir(output, { recursive: true, mode: 0o700 });
  if (await realpath(output) !== output) throw new Error('Backup directory must not be an alias');

  if (action === 'dump') {
    const name = `${db}-${randomUUID()}.archive`;
    const archive = path.join(output, name);
    const staging = `${archive}.part`;
    try {
      await runTool('mongodump', ['--uri', uri, '--archive'], staging);
      await rename(staging, archive);
    } catch (error) {
      await unlink(staging).catch(cleanupError => {
        if (cleanupError.code !== 'ENOENT') throw cleanupError;
      });
      throw error;
    }
    console.log(`Backup created in backups/${name}`);
    return;
  }

  const prefix = `${db}-restore-`;
  if (!values.target?.startsWith(prefix) || !/^[a-z0-9-]{1,20}$/.test(values.target.slice(prefix.length))) {
    throw new Error(`Select a distinct disposable database beginning with ${prefix}`);
  }
  if (!values.archive?.startsWith(`${db}-`) || !/^[a-z0-9-]+\.archive$/.test(values.archive)) {
    throw new Error('Select an archive filename from the current environment backup directory');
  }
  const archive = path.join(output, values.archive);
  if (await realpath(archive) !== archive || !(await stat(archive)).isFile()) {
    throw new Error('Restore requires a regular archive file');
  }
  if (values.confirm === undefined) {
    console.log(`Restore plan only. Archive: ${values.archive}. Target: ${values.target}.`);
    return;
  }
  if (values.confirm !== CONFIRM_RESTORE) throw new Error('Invalid restore confirmation');
  await assertEmptyDatabase(uri, values.target);
  await runTool('mongorestore', [
    '--uri', `mongodb://127.0.0.1:${match[1]}`, `--archive=${archive}`,
    `--nsInclude=${db}.*`, `--nsFrom=${db}.*`, `--nsTo=${values.target}.*`, '--stopOnError',
  ]);
  console.log(`Archive restored to ${values.target}`);
}

main().catch(error => {
  console.error(`Backup utility failed: ${error.message}`);
  process.exitCode = 1;
});
