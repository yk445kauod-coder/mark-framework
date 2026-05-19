const graphlib = require('graphlib');
const yaml = require('js-yaml');

/**
 * AppGraph is the core semantic representation of a Mark application.
 * It unifies intent from frontend, backend, design, and tree files.
 */
class AppGraph {
    constructor() {
        this.graph = new graphlib.Graph({ directed: true });
        this.metadata = {};
        this.designSystem = {};
    }

    addNode(id, data) {
        this.graph.setNode(id, data);
    }

    addEdge(source, target, label) {
        this.graph.setEdge(source, target, label);
    }

    setDesignSystem(design) {
        this.designSystem = design;
    }

    setMetadata(meta) {
        this.metadata = meta;
    }

    getGraph() {
        return this.graph;
    }

    // Export the graph in a token-efficient YAML format for AI consumption
    toSemanticYAML() {
        const nodes = this.graph.nodes().map(n => ({
            id: n,
            ...this.graph.node(n)
        }));
        const edges = this.graph.edges().map(e => ({
            from: e.v,
            to: e.w,
            label: this.graph.edge(e)
        }));
        
        return yaml.dump({
            app: this.metadata.name || 'Mark App',
            design: this.designSystem,
            nodes,
            edges
        });
    }
}

module.exports = AppGraph;
