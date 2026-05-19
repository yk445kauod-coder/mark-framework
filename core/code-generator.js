const fs = require('fs-extra');
const path = require('path');

class CodeGenerator {
    constructor(appGraph, outputDir) {
        this.appGraph = appGraph;
        this.outputDir = outputDir;
        this.graph = appGraph.getGraph();
    }

    async generate() {
        await fs.ensureDir(this.outputDir);
        await fs.ensureDir(path.join(this.outputDir, 'frontend'));
        await fs.ensureDir(path.join(this.outputDir, 'backend'));
        await fs.ensureDir(path.join(this.outputDir, 'database'));

        const nodes = this.graph.nodes();
        for (const nodeId of nodes) {
            const nodeData = this.graph.node(nodeId);
            if (nodeData.type === 'frontend') {
                await this.generatePage(nodeId, nodeData);
            } else if (nodeData.type === 'backend') {
                await this.generateService(nodeId, nodeData);
            }
        }

        await this.generateGlobalStyles();
    }

    async generatePage(id, data) {
        const name = id.split(':')[1];
        let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${name.toUpperCase()} - Compiled by Mark</title>
    <link rel="stylesheet" href="../styles.css">
</head>
<body>
    <div id="app" class="mark-root">
        ${this.renderIntents(data.intent)}
    </div>
    <script src="./${name}.js"></script>
</body>
</html>`;

        await fs.writeFile(path.join(this.outputDir, 'frontend', `${name}.html`), html);
        
        // Generate JS logic for the page
        let js = `// Generated logic for ${name}\n`;
        data.intent.forEach(intent => {
            if (intent.props.action) {
                js += `async function handle${intent.props.action}() {
    console.log('Action ${intent.props.action} triggered');
    const response = await fetch('/api/${name}');
    const result = await response.json();
    console.log(result);
}\n`;
            }
        });
        await fs.writeFile(path.join(this.outputDir, 'frontend', `${name}.js`), js);
    }

    renderIntents(intents) {
        return intents.map(intent => {
            const props = intent.props;
            switch(intent.component) {
                case 'Card':
                    return `<div class="m-card"><h2>${props.title || ''}</h2></div>`;
                case 'Input':
                    return `<input type="${props.type || 'text'}" placeholder="${props.placeholder || ''}" name="${props.name || ''}" class="m-input">`;
                case 'Button':
                    return `<button class="m-btn-${props.variant || 'primary'}" onclick="handle${props.action || ''}()">${props.label || 'Button'}</button>`;
                default:
                    return `<div class="m-unknown">${intent.component}</div>`;
            }
        }).join('\n        ');
    }

    async generateService(id, data) {
        const name = id.split(':')[1];
        let code = `// Compiled Backend Service: ${name}\n`;
        
        // Add data models as JSON schemas or mock data
        if (data.dataModels.length > 0) {
            code += `const models = ${JSON.stringify(data.dataModels, null, 2)};\n`;
        }

        // Add actions
        data.actions.forEach(action => {
            code += action + '\n';
        });

        // Mock API implementation
        code += `
export async function onRequest(context) {
    return new Response(JSON.stringify({ message: "Hello from ${name} service" }), {
        headers: { "content-type": "application/json" }
    });
}`;

        await fs.writeFile(path.join(this.outputDir, 'backend', `${name}.js`), code);
    }

    async generateGlobalStyles() {
        const design = this.appGraph.designSystem;
        const theme = design.theme || {};
        const colors = theme.colors || {};

        let css = `
:root {
    --primary: ${colors.primary || '#0285ff'};
    --bg: ${colors.bg || '#ffffff'};
    --text: ${colors.text || '#000000'};
}

body {
    background-color: var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    margin: 0;
}

.mark-root {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.05);
    width: 100%;
    max-width: 400px;
}

.m-card { margin-bottom: 1.5rem; }
.m-input {
    width: 100%;
    padding: 0.75rem;
    margin-bottom: 1rem;
    border: 1px solid #eee;
    border-radius: 6px;
    box-sizing: border-box;
}

.m-btn-primary {
    width: 100%;
    padding: 0.75rem;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
}
`;
        await fs.writeFile(path.join(this.outputDir, 'styles.css'), css);
    }
}

module.exports = CodeGenerator;
