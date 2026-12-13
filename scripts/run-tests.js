const ts = require('typescript');
const fs = require('fs');
const path = require('path');

const outDir = '.tmp-test';
fs.rmSync(outDir, { recursive: true, force: true });

function compileDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      compileDir(full);
    } else if (entry.name.endsWith('.ts')) {
      const src = fs
        .readFileSync(full, 'utf8')
        .replace(/@\//g, path.resolve(outDir, 'src').replace(/\\/g, '/') + '/');
      const js = ts.transpileModule(src, {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          esModuleInterop: true,
        },
      }).outputText;
      const dest = path.join(outDir, full.replace(/\.ts$/, '.js'));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, js);
    }
  }
}

compileDir('src/types');
compileDir('src/lib/commerce');

let testSrc = fs.readFileSync('scripts/test-council.mjs', 'utf8');
testSrc = testSrc.replace(
  /\.\.\/src\/lib\/commerce\/([A-Za-z0-9_]+)\.ts/g,
  './src/lib/commerce/$1.js'
);
// Wrap top-level await in async IIFE for CommonJS
const wrapped = `(async () => {\n${testSrc.replace(/import\s+assert\s+from\s+'node:assert\/strict';/, "const assert = require('node:assert/strict');").replace(/import\s+\{([^}]+)\}\s+from\s+'([^']+)';/g, 'const {$1} = require("$2");')}\n})().catch((err) => { console.error(err); process.exit(1); });`;
fs.writeFileSync(path.join(outDir, 'test-council.js'), wrapped);

require(path.resolve(outDir, 'test-council.js'));
