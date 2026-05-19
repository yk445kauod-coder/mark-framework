const graphlib = require('graphlib');
const yaml = require('js-yaml');

class AppGraphV3 {
    constructor() {
        this.graph = new graphlib.Graph({ directed: true });
        this.state = {};
        this.routes = [];
        this.dbSchema = {};
        this.designSystem = {};
        this.externalApis = {};
    }

    addNode(id, data) {
        this.graph.setNode(id, data);
    }

    addEdge(source, target, label) {
        this.graph.setEdge(source, target, label);
    }

    defineState(key, initialValue) {
        this.state[key] = initialValue;
    }

    addRoute(path, component) {
        this.routes.push({ path, component });
    }

    defineTable(name, columns) {
        this.dbSchema[name] = columns;
    }

    defineExternalApi(name, config) {
        this.externalApis[name] = config;
    }

    setDesignSystem(design) {
        this.designSystem = design;
    }

    toSemanticBundle() {
        return yaml.dump({
            app: this.metadata || {},
            design: this.designSystem,
            state: this.state,
            routes: this.routes,
            database: this.dbSchema,
            apis: this.externalApis,
            nodes: this.graph.nodes().map(n => ({ id: n, ...this.graph.node(n) })),
            edges: this.graph.edges().map(e => ({ from: e.v, to: e.w, label: this.graph.edge(e) }))
        });
    }
}

module.exports = AppGraphV3;
