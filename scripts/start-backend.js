const { spawn } = require('child_process');
const path = require('path');

const cwd = path.resolve(__dirname, '..');
const nextBin = path.join(cwd, 'node_modules', 'next', 'dist', 'bin', 'next');
const child = spawn(process.execPath, [nextBin, 'dev', '--hostname', '0.0.0.0', '--port', '3000'], {
  cwd,
  stdio: 'inherit',
  shell: false,
  env: process.env,
});

child.on('exit', (code, signal) => {
  console.log(`Backend process exited with code ${code} signal ${signal}`);
  process.exit(code ?? 1);
});

child.on('error', (error) => {
  console.error('Failed to start backend:', error);
  process.exit(1);
});
