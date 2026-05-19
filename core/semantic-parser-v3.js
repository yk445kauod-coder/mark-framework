const fs = require('fs-extra');
const path = require('path');
const MarkdownIt = require('markdown-it');
const yaml = require('js-yaml');
const AppGraphV3 = require('./app-graph-v3');

class SemanticParserV3 {
    constructor() {
        this.md = new MarkdownIt();
        this.appGraph = new AppGraphV3();
    }

    async parseProject(projectPath) {
        // 1. Core Configs
        await this.parsePublic(path.join(projectPath, 'public'));
        
        // 2. Database & Backend
        await this.parseBackend(path.join(projectPath, 'backend'));

        // 3. App Pages & Logic
        await this.parseApp(path.join(projectPath, 'app'));

        return this.appGraph;
    }

    async parsePublic(dir) {
        const designPath = path.join(dir, 'design.md');
        const treePath = path.join(dir, 'tree.md');

        if (await fs.pathExists(designPath)) {
            const content = await fs.readFile(designPath, 'utf8');
            this.extractYaml(content, (data) => this.appGraph.setDesignSystem(data));
        }

        if (await fs.pathExists(treePath)) {
            const content = await fs.readFile(treePath, 'utf8');
            this.extractYaml(content, (data) => {
                this.appGraph.metadata = data;
                if (data.routes) {
                    Object.entries(data.routes).forEach(([p, c]) => this.appGraph.addRoute(p, c));
                }
            });
        }
    }

    async parseBackend(dir) {
        if (!(await fs.pathExists(dir))) return;
        const files = await fs.readdir(dir);
        for (const file of files) {
            if (file.endsWith('.md')) {
                const content = await fs.readFile(path.join(dir, file), 'utf8');
                const name = path.basename(file, '.md');
                
                this.extractYaml(content, (data) => {
                    if (data.schema) {
                        Object.entries(data.schema).forEach(([table, cols]) => 
                            this.appGraph.defineTable(table, cols));
                    }
                    if (data.external_apis) {
                        Object.entries(data.external_apis).forEach(([api, config]) => 
                            this.appGraph.defineExternalApi(api, config));
                    }
                });

                const nodeId = `backend:${name}`;
                this.appGraph.addNode(nodeId, { type: 'backend', content });
            }
        }
    }

    async parseApp(dir) {
        if (!(await fs.pathExists(dir))) return;
        const files = await fs.readdir(dir);
        for (const file of files) {
            if (file.endsWith('.md')) {
                const content = await fs.readFile(path.join(dir, file), 'utf8');
                const name = path.basename(file, '.md');
                const nodeId = `frontend:${name}`;

                const intents = [];
                const tokens = this.md.parse(content, {});
                tokens.forEach(token => {
                    if (token.type === 'inline') {
                        const match = token.content.match(/<Component:(\w+)([^>]*)\/?>/);
                        if (match) {
                            intents.push({ component: match[1], props: this.parseProps(match[2]) });
                        }
                    }
                });

                this.extractYaml(content, (data) => {
                    if (data.state) {
                        Object.entries(data.state).forEach(([k, v]) => this.appGraph.defineState(k, v));
                    }
                });

                this.appGraph.addNode(nodeId, { type: 'frontend', intents, content });
                this.appGraph.addEdge(nodeId, `backend:${name}`, 'logic-binding');
            }
        }
    }

    extractYaml(content, callback) {
        const tokens = this.md.parse(content, {});
        tokens.forEach(token => {
            if (token.type === 'fence' && (token.info === 'yaml' || token.info === 'yml')) {
                try {
                    const data = yaml.load(token.content);
                    callback(data);
                } catch (e) { console.error('YAML Parse Error', e); }
            }
        });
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

module.exports = SemanticParserV3;
