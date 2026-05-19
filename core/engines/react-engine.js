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
        await this.generateAppStructure();
        await this.generatePages();
        await this.generateComponents();
    }

    async generateViteConfig() {
        const config = `
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});`;
        await fs.writeFile(path.join(this.outputDir, 'vite.config.js'), config);
        
        const pkg = {
            name: "mark-frontend",
            private: true,
            version: "0.0.0",
            type: "module",
            scripts: {
                dev: "vite",
                build: "vite build",
                preview: "vite preview"
            },
            dependencies: {
                react: "^18.2.0",
                "react-dom": "^18.2.0",
                "react-router-dom": "^6.14.2"
            }
        };
        await fs.writeJson(path.join(this.outputDir, 'package.json'), pkg, { spaces: 2 });
    }

    async generateAppStructure() {
        const mainJs = `
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`;
        await fs.writeFile(path.join(this.outputDir, 'main.jsx'), mainJs);

        const indexHtml = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mark v3 App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.jsx"></script>
  </body>
</html>`;
        await fs.writeFile(path.join(this.outputDir, 'index.html'), indexHtml);
    }

    async generatePages() {
        const nodes = this.appGraph.graph.nodes();
        const pages = [];

        for (const nodeId of nodes) {
            const nodeData = this.appGraph.graph.node(nodeId);
            if (nodeData.type === 'frontend') {
                const name = nodeId.split(':')[1];
                const componentName = name.charAt(0).toUpperCase() + name.slice(1);
                pages.push({ name, componentName });

                const code = `
import React, { useState } from 'react';

export default function ${componentName}() {
    ${this.generateStateHooks()}
    
    return (
        <div className="page-${name}">
            ${this.renderIntents(nodeData.intents)}
        </div>
    );
}`;
                await fs.ensureDir(path.join(this.outputDir, 'pages'));
                await fs.writeFile(path.join(this.outputDir, 'pages', `${componentName}.jsx`), code);
            }
        }

        this.generateRouter(pages);
    }

    generateStateHooks() {
        return Object.entries(this.appGraph.state).map(([k, v]) => {
            return `const [${k}, set${k.charAt(0).toUpperCase() + k.slice(1)}] = useState(${JSON.stringify(v)});`;
        }).join('\n    ');
    }

    renderIntents(intents) {
        return intents.map(intent => {
            const props = intent.props;
            const propsStr = Object.entries(props).map(([k, v]) => `${k}="${v}"`).join(' ');
            return `<${intent.component} ${propsStr} />`;
        }).join('\n            ');
    }

    async generateRouter(pages) {
        const imports = pages.map(p => `import ${p.componentName} from './pages/${p.componentName}';`).join('\n');
        const routes = pages.map(p => `<Route path="/${p.name === 'index' ? '' : p.name}" element={<${p.componentName} />} />`).join('\n          ');

        const appJs = `
import React from 'react';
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

export default App;`;
        await fs.writeFile(path.join(this.outputDir, 'App.jsx'), appJs);
    }

    async generateComponents() {
        const components = ['Card', 'Button', 'Input', 'Navbar'];
        await fs.ensureDir(path.join(this.outputDir, 'components'));
        
        for (const comp of components) {
            const code = `
import React from 'react';

export function ${comp}(props) {
    return <div className="m-${comp.toLowerCase()}">{props.children || props.label || props.title || '${comp}'}</div>;
}`;
            await fs.writeFile(path.join(this.outputDir, 'components', `${comp}.jsx`), code);
        }
    }
}

module.exports = ReactEngine;
