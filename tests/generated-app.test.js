const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const example = path.join(root, 'example');

function build() {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mark-build-'));
    execFileSync(process.execPath, [path.join(root, 'cli', 'mark-v3.js'), 'build', example, '-o', out], { stdio: 'ignore' });
    return path.join(out, 'frontend');
}

function walk(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
    });
}

const frontend = build();
const files = walk(frontend);
const jsx = files.filter(f => f.endsWith('.jsx') || f.endsWith('.js') || f.endsWith('.jsx'));

function importsOf(file) {
    const source = fs.readFileSync(file, 'utf8');
    const found = [];
    const re = /import\s+(?:[^'\"]+from\s+)?['\"]([^'\"]+)['\"]/g;
    let m;
    while ((m = re.exec(source))) found.push(m[1]);
    return found;
}

function resolveRelative(from, spec) {
    const base = path.resolve(path.dirname(from), spec);
    const candidates = [base, base + '.jsx', base + '.js', base + '.css', path.join(base, 'index.js')];
    return candidates.find(c => fs.existsSync(c));
}

test('the build emits the files a vite app needs', () => {
    for (const required of ['index.html', 'main.jsx', 'App.jsx', 'index.css', 'vite.config.js', 'package.json']) {
        assert.ok(fs.existsSync(path.join(frontend, required)), `missing ${required}`);
    }
});

test('every relative import resolves to a generated file', () => {
    for (const file of jsx) {
        for (const spec of importsOf(file)) {
            if (!spec.startsWith('.')) continue;
            assert.ok(resolveRelative(file, spec), `${path.relative(frontend, file)} imports ${spec}, which is not generated`);
        }
    }
});

test('every bare import is declared in the generated package.json', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(frontend, 'package.json'), 'utf8'));
    const declared = new Set([...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.devDependencies || {})]);
    for (const file of jsx) {
        for (const spec of importsOf(file)) {
            if (spec.startsWith('.') || spec.startsWith('/')) continue;
            const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
            assert.ok(declared.has(name), `${path.relative(frontend, file)} imports ${name}, which package.json does not declare`);
        }
    }
});

test('pages import the components they render', () => {
    for (const page of files.filter(f => f.includes(`${path.sep}pages${path.sep}`))) {
        const source = fs.readFileSync(page, 'utf8');
        const imported = new Set();
        for (const m of source.matchAll(/import\s*\{([^}]+)\}\s*from/g)) {
            m[1].split(',').forEach(name => imported.add(name.trim()));
        }
        const rendered = new Set((source.match(/<(Card|Button|Input|Navbar)\b/g) || []).map(tag => tag.slice(1)));
        for (const component of rendered) {
            assert.ok(imported.has(component), `${path.basename(page)} renders <${component}> without importing it`);
        }
    }
});

test('the design tokens from public/design.md reach index.css', () => {
    const css = fs.readFileSync(path.join(frontend, 'index.css'), 'utf8');
    const design = fs.readFileSync(path.join(example, 'public', 'design.md'), 'utf8');
    const primary = design.match(/primary:\s*["']?(#[0-9a-fA-F]{3,8})/)[1];
    const font = design.match(/fontFamily:\s*["']?([^"'\n]+)/)[1].trim();
    assert.ok(css.includes(primary), `index.css is missing the primary colour ${primary}`);
    assert.ok(css.includes(font), `index.css is missing the font family ${font}`);
});

test('index.html only points at files the build writes', () => {
    const html = fs.readFileSync(path.join(frontend, 'index.html'), 'utf8');
    const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
    for (const ref of refs) {
        const rel = ref.replace(/^\//, '');
        const resolved = [path.join(frontend, rel), path.join(frontend, 'public', rel)].find(c => fs.existsSync(c));
        assert.ok(resolved, `index.html references ${ref}, which is not generated`);
    }
});
