const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const example = path.join(__dirname, '..', 'example');

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'mark-out-'));
}

test('the v3 build writes a vite app that imports one file per page', async () => {
  const out = tmpDir();
  const SemanticParserV3 = require('../core/semantic-parser-v3');
  const ReactEngine = require('../core/engines/react-engine');

  const appGraph = await new SemanticParserV3().parseProject(example);
  await new ReactEngine(appGraph, out).generate();

  const frontend = path.join(out, 'frontend');
  const app = fs.readFileSync(path.join(frontend, 'App.jsx'), 'utf8');
  const pages = fs.readdirSync(path.join(frontend, 'pages'));

  assert.ok(pages.length > 0, 'expected at least one page');
  assert.match(app, /from '\.\/pages\//);
  assert.strictEqual((app.match(/from '\.\/pages\//g) || []).length, pages.length);
  assert.ok(fs.existsSync(path.join(frontend, 'main.jsx')));
  assert.ok(fs.existsSync(path.join(frontend, 'package.json')));
  assert.ok(fs.existsSync(path.join(frontend, 'vite.config.js')));
});

test('the mark-v3 CLI exits 0 and prints the output path', () => {
  const out = tmpDir();
  const stdout = execFileSync(process.execPath, [path.join(__dirname, '..', 'cli', 'mark-v3.js'), 'build', example, '-o', out], { encoding: 'utf8' });

  assert.match(stdout, /Build Complete/);
  assert.ok(fs.existsSync(path.join(out, 'frontend', 'App.jsx')));
});
