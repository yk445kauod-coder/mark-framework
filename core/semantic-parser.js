const fs = require('fs-extra');
const path = require('path');
const MarkdownIt = require('markdown-it');
const yaml = require('js-yaml');
const AppGraph = require('./app-graph');

class SemanticParser {
    constructor() {
        this.md = new MarkdownIt();
        this.appGraph = new AppGraph();
    }

    async parseProject(projectPath) {
        // 1. Parse public/design.md first (The UI Soul)
        await this.parseDesign(path.join(projectPath, 'public/design.md'));

        // 2. Parse public/tree.md (The Architecture Map)
        await this.parseTree(path.join(projectPath, 'public/tree.md'));

        // 3. Parse app/*.md (Frontend Intents)
        await this.parseFolder(path.join(projectPath, 'app'), 'frontend');

        // 4. Parse backend/*.md (Backend Intents)
        await this.parseFolder(path.join(projectPath, 'backend'), 'backend');

        return this.appGraph;
    }

    async parseDesign(filePath) {
        if (await fs.pathExists(filePath)) {
            const content = await fs.readFile(filePath, 'utf8');
            const tokens = this.md.parse(content, {});
            tokens.forEach(token => {
                if (token.type === 'fence' && (token.info === 'yaml' || token.info === 'yml')) {
                    const design = yaml.load(token.content);
                    this.appGraph.setDesignSystem(design);
                }
            });
        }
    }

    async parseTree(filePath) {
        if (await fs.pathExists(filePath)) {
            const content = await fs.readFile(filePath, 'utf8');
            const tokens = this.md.parse(content, {});
            // Tree logic: Connects high-level concepts
            // For MVP, we'll extract app metadata
            tokens.forEach(token => {
                if (token.type === 'fence' && (token.info === 'yaml' || token.info === 'yml')) {
                    const tree = yaml.load(token.content);
                    this.appGraph.setMetadata(tree);
                }
            });
        }
    }

    async parseFolder(folderPath, type) {
        if (await fs.pathExists(folderPath)) {
            const files = await fs.readdir(folderPath);
            for (const file of files) {
                if (file.endsWith('.md')) {
                    await this.parseFile(path.join(folderPath, file), type);
                }
            }
        }
    }

    async parseFile(filePath, type) {
        const content = await fs.readFile(filePath, 'utf8');
        const fileName = path.basename(filePath, '.md');
        const nodeId = `${type}:${fileName}`;
        
        const tokens = this.md.parse(content, {});
        const nodeData = {
            type,
            intent: [],
            actions: [],
            dataModels: []
        };

        tokens.forEach(token => {
            if (token.type === 'inline') {
                // Extract Component Intents: <Component:Name ... />
                const componentMatch = token.content.match(/<Component:(\w+)([^>]*)\/?>/);
                if (componentMatch) {
                    nodeData.intent.push({
                        component: componentMatch[1],
                        props: this.parseProps(componentMatch[2])
                    });
                }
            } else if (token.type === 'fence' && token.info === 'javascript') {
                nodeData.actions.push(token.content);
            } else if (token.type === 'fence' && token.info === 'yaml') {
                nodeData.dataModels.push(yaml.load(token.content));
            }
        });

        this.appGraph.addNode(nodeId, nodeData);

        // Auto-link frontend to backend if naming matches
        if (type === 'frontend') {
            this.appGraph.addEdge(nodeId, `backend:${fileName}`, 'data-source');
        }
    }

    parseProps(propsRaw) {
        const props = {};
        const propRegex = /(\w+)="([^"]*)"/g;
        let m;
        while ((m = propRegex.exec(propsRaw)) !== null) {
            props[m[1]] = m[2];
        }
        return props;
    }
}

module.exports = SemanticParser;
