import { spawn } from 'node:child_process';

const commands = [
  process.platform === 'win32'
    ? { name: 'api', command: 'cmd.exe', args: ['/d', '/s', '/c', 'npm.cmd run dev:api'] }
    : { name: 'api', command: 'npm', args: ['run', 'dev:api'] },
  process.platform === 'win32'
    ? { name: 'web', command: 'cmd.exe', args: ['/d', '/s', '/c', 'npm.cmd run dev:web'] }
    : { name: 'web', command: 'npm', args: ['run', 'dev:web'] },
];

const children = [];
let shuttingDown = false;

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 250);
}

for (const entry of commands) {
  const child = spawn(entry.command, entry.args, {
    stdio: 'inherit',
    shell: false,
  });

  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0) shutdown(code ?? 1);
  });

  child.on('error', () => shutdown(1));
  children.push(child);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
