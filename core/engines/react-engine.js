const fs = require('fs-extra');
const path = require('path');

class ReactEngine {
    constructor(appGraph, outputDir) {
        this.appGraph = appGraph;
        this.outputDir = path.join(outputDir, 'frontend');
    }

    async generate() {
        await fs.ensureDir(this.outputDir);
        await this.generateViteConfig();
        await this.generateStyles();
        await this.generateAppStructure();
        await this.generatePages();
        await this.generateComponents();
    }

    tokens() {
        const theme = (this.appGraph.designSystem && this.appGraph.designSystem.theme) || {};
        const colors = theme.colors || {};
        const typography = theme.typography || {};
        return {
            primary: colors.primary || '#6366f1',
            bg: colors.bg || '#f8fafc',
            text: colors.text || '#0f172a',
            fontFamily: typography.fontFamily || 'system-ui, sans-serif'
        };
    }

    async generateViteConfig() {
        const config = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`;
        await fs.writeFile(path.join(this.outputDir, 'vite.config.js'), config);

        const pkg = {
            name: 'mark-frontend',
            private: true,
            version: '0.0.0',
            type: 'module',
            scripts: {
                dev: 'vite',
                build: 'vite build',
                preview: 'vite preview'
            },
            dependencies: {
                react: '^18.2.0',
                'react-dom': '^18.2.0',
                'react-router-dom': '^6.14.2'
            },
            devDependencies: {
                '@vitejs/plugin-react': '^4.3.1',
                vite: '^5.4.0'
            }
        };
        await fs.writeJson(path.join(this.outputDir, 'package.json'), pkg, { spaces: 2 });
    }

    async generateStyles() {
        const t = this.tokens();
        const css = `:root {
  --mark-primary: ${t.primary};
  --mark-bg: ${t.bg};
  --mark-text: ${t.text};
  --mark-font: ${t.fontFamily};
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--mark-bg);
  color: var(--mark-text);
  font-family: var(--mark-font);
}

.mark-app { max-width: 64rem; margin: 0 auto; padding: 2rem 1.25rem; }

.m-card {
  border: 1px solid color-mix(in srgb, var(--mark-text) 12%, transparent);
  border-radius: 0.75rem;
  padding: 1rem 1.25rem;
  background: #fff;
  margin-bottom: 1rem;
}

.m-input {
  width: 100%;
  padding: 0.6rem 0.75rem;
  border: 1px solid color-mix(in srgb, var(--mark-text) 20%, transparent);
  border-radius: 0.5rem;
  font: inherit;
  margin-bottom: 0.75rem;
}

.m-button {
  padding: 0.6rem 1rem;
  border: 0;
  border-radius: 0.5rem;
  background: var(--mark-primary);
  color: #fff;
  font: inherit;
  cursor: pointer;
}

.m-navbar {
  display: flex;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid color-mix(in srgb, var(--mark-text) 12%, transparent);
  margin-bottom: 1.5rem;
}
`;
        await fs.writeFile(path.join(this.outputDir, 'index.css'), css);
    }

    async generateAppStructure() {
        const mainJs = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;
        await fs.writeFile(path.join(this.outputDir, 'main.jsx'), mainJs);

        const t = this.tokens();
        const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${t.primary}"/><path d="M9 22V10h3l4 6 4-6h3v12h-3v-7l-4 6-4-6v7z" fill="#fff"/></svg>`;
        await fs.ensureDir(path.join(this.outputDir, 'public'));
        await fs.writeFile(path.join(this.outputDir, 'public', 'favicon.svg'), favicon);

        const indexHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mark App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.jsx"></script>
  </body>
</html>
`;
        await fs.writeFile(path.join(this.outputDir, 'index.html'), indexHtml);
    }

    async generatePages() {
        const nodes = this.appGraph.graph.nodes();
        const pages = [];
        await fs.ensureDir(path.join(this.outputDir, 'pages'));

        for (const nodeId of nodes) {
            const nodeData = this.appGraph.graph.node(nodeId);
            if (nodeData.type !== 'frontend') continue;

            const name = nodeId.split(':')[1];
            const componentName = name.charAt(0).toUpperCase() + name.slice(1);
            const used = this.componentsUsedBy(nodeData.intents || []);
            pages.push({ name, componentName });

            const imports = used.length
                ? `import { ${used.join(', ')} } from '../components/${used.length === 1 ? used[0] : 'index'}';
`
                : '';
            const code = `import React, { useState } from 'react';
${imports}
export default function ${componentName}() {
    ${this.generateStateHooks()}

    return (
        <div className="page-${name}">
            ${this.renderIntents(nodeData.intents || [])}
        </div>
    );
}
`;
            await fs.writeFile(path.join(this.outputDir, 'pages', `${componentName}.jsx`), code);
        }

        await this.generateRouter(pages);
    }

    componentsUsedBy(intents) {
        const known = ['Card', 'Button', 'Input', 'Navbar'];
        const used = new Set();
        for (const intent of intents) {
            if (known.includes(intent.component)) used.add(intent.component);
        }
        return known.filter(c => used.has(c));
    }

    generateStateHooks() {
        return Object.entries(this.appGraph.state || {}).map(([k, v]) => {
            const setter = `set${k.charAt(0).toUpperCase()}${k.slice(1)}`;
            return `const [${k}, ${setter}] = useState(${JSON.stringify(v)});`;
        }).join('\n    ');
    }

    renderIntents(intents) {
        return intents.map(intent => {
            const props = intent.props || {};
            const propsStr = Object.entries(props)
                .map(([k, v]) => `${k}={${JSON.stringify(v)}}`)
                .join(' ');
            return `<${intent.component} ${propsStr} />`;
        }).join('\n            ');
    }

    async generateRouter(pages) {
        const imports = pages.map(p => `import ${p.componentName} from './pages/${p.componentName}';`).join('\n');
        const routes = pages.map(p => `<Route path="/${p.name === 'index' ? '' : p.name}" element={<${p.componentName} />} />`).join('\n          ');

        const appJs = `import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
${imports}

function App() {
  return (
    <Router>
      <div className="mark-app">
        <Routes>
          ${routes}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
`;
        await fs.writeFile(path.join(this.outputDir, 'App.jsx'), appJs);
    }

    async generateComponents() {
        const components = {
            Card: `export function Card(props) {
    return <div className="m-card">{props.title ? <strong>{props.title}</strong> : null}{props.children}</div>;
}`,
            Button: `export function Button(props) {
    return <button className="m-button" onClick={props.onClick}>{props.label || props.children || 'Button'}</button>;
}`,
            Input: `export function Input(props) {
    return <input className="m-input" type={props.type || 'text'} placeholder={props.placeholder} name={props.name} />;
}`,
            Navbar: `export function Navbar(props) {
    return <nav className="m-navbar">{props.children || 'Mark'}</nav>;
}`
        };

        const dir = path.join(this.outputDir, 'components');
        await fs.ensureDir(dir);

        for (const [name, body] of Object.entries(components)) {
            await fs.writeFile(path.join(dir, `${name}.jsx`), `import React from 'react';

${body}
`);
        }

        const index = Object.keys(components)
            .map(name => `export { ${name} } from './${name}';`)
            .join('\n');
        await fs.writeFile(path.join(dir, 'index.js'), index + '\n');
    }
}

module.exports = ReactEngine;
