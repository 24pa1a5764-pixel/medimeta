const { spawnSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const action = process.argv[2] || 'dev';

function runCmd(cmd, args, cwd, async = false) {
  console.log(`Running ${cmd} ${args.join(' ')} in ${cwd}...`);
  if (async) {
    const p = spawn(cmd, args, { cwd, stdio: 'inherit', shell: true });
    p.on('error', (err) => console.error(`Failed to start process in ${cwd}:`, err));
    return p;
  } else {
    const res = spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: true });
    if (res.status !== 0) {
      console.error(`Command failed in ${cwd} with exit code ${res.status}`);
      if (!async) process.exit(res.status || 1);
    }
  }
}

const hasFrontend = fs.existsSync(path.join(__dirname, 'frontend', 'package.json'));

if (action === 'install') {
  runCmd('npm', ['install'], __dirname);
  runCmd('npm', ['install'], path.join(__dirname, 'backend'));
  if (hasFrontend) {
    runCmd('npm', ['install'], path.join(__dirname, 'frontend'));
  } else {
    console.log('Skipping frontend install (no frontend folder found)');
  }
} else if (action === 'build') {
  runCmd('npm', ['run', 'build'], path.join(__dirname, 'backend'));
  if (hasFrontend) {
    runCmd('npm', ['run', 'build'], path.join(__dirname, 'frontend'));
  } else {
    console.log('Skipping frontend build (no frontend folder found)');
  }
} else if (action === 'dev') {
  const processes = [];
  
  const backend = runCmd('npm', ['run', 'dev'], path.join(__dirname, 'backend'), true);
  if (backend) processes.push(backend);
  
  if (hasFrontend) {
    const frontend = runCmd('npm', ['run', 'dev'], path.join(__dirname, 'frontend'), true);
    if (frontend) processes.push(frontend);
  } else {
    console.log('\n💡 Note: No frontend/package.json found. Starting backend server only.');
  }

  process.on('SIGINT', () => {
    processes.forEach(p => p.kill());
    process.exit();
  });
}
