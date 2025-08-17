#!/usr/bin/env node

/**
 * krish-frontend CLI
 * Usage:
 *   krish-frontend            -> creates 'frontend' folder by default
 *   krish-frontend my-app     -> creates 'my-app' folder
 */

const { execSync } = require('child_process');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

const DEFAULT_NAME = 'frontend';
const TAILWIND_DEPS = ['tailwindcss', '@tailwindcss/vite'];
const EXTRA_DEPS = [
  'axios',
  'framer-motion',
  'lucide-react',
  'react',
  'react-dom',
  'react-icons',
  'react-router-dom'
];

function run(cmd, opts = {}) {
  console.log(`\n> ${cmd}\n`);
  execSync(cmd, { stdio: 'inherit', ...opts });
}

async function write(filePath, content) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  await fsp.writeFile(filePath, content, 'utf8');
  console.log(`wrote: ${filePath}`);
}

async function main() {
  try {
    const targetArg = process.argv[2] || DEFAULT_NAME;
    const target = path.resolve(process.cwd(), targetArg);

    if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
      console.error(`Error: target folder "${targetArg}" already exists and is not empty. Aborting.`);
      process.exit(1);
    }

    // Step 1: Create Vite project
    run(`npm create vite@latest ${targetArg} -- --template react`);

    // Step 2: Install base deps (react, etc.)
    run(`npm install`, { cwd: target });

    // Step 3: Create .env
    const envContent = `VITE_BASE_URL=http://localhost:YOUR_PORT
`;
    await write(path.join(target, '.env'), envContent);

    // Step 4: Create .gitignore
    const gitignore = `.env
node_modules
`;
    await write(path.join(target, '.gitignore'), gitignore);

    // Step 5: Install Tailwind packages (latest)
    run(`npm install ${TAILWIND_DEPS.join(' ')}`, { cwd: target });

    // Step 6: Install extra dependencies (latest versions)
    run(`npm install ${EXTRA_DEPS.join(' ')}`, { cwd: target });

    // Step 7: Overwrite vite.config.js
    const viteConfig = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
`;
    await write(path.join(target, 'vite.config.js'), viteConfig);

    // Step 8: Ensure src folder exists
    const srcPath = path.join(target, 'src');
    if (!fs.existsSync(srcPath)) {
      await fsp.mkdir(srcPath, { recursive: true });
    }

    // Step 9: Overwrite index.css
    await write(path.join(srcPath, 'index.css'), `@import "tailwindcss";\n`);

    // Step 10: Overwrite App.jsx
    const appJsx = `import React from 'react'

const App = () => {
  return (
    <div className="bg-red-500">App</div>
  )
}

export default App
`;
    await write(path.join(srcPath, 'App.jsx'), appJsx);

    // Step 11: Empty App.css
    await write(path.join(srcPath, 'App.css'), '');

    // Step 12: Create Pages, Components, Context folders
    for (const f of ['Pages', 'Components', 'Context']) {
      await fsp.mkdir(path.join(srcPath, f), { recursive: true });
      console.log(`created folder: ${path.join(targetArg, 'src', f)}`);
    }

    console.log('\nAll done ✅');
    console.log(`\nNext steps:`);
    console.log(`  cd ${targetArg}`);
    console.log(`  (edit .env and replace YOUR_PORT)`);
    console.log(`  npm run dev`);
    console.log('\nEnjoy 🎉');

  } catch (err) {
    console.error('Fatal error:', err);
    process.exit(1);
  }
}

main();
