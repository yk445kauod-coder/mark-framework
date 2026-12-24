const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');

const SemanticParser = require('../core/semantic-parser');

const example = path.join(__dirname, '..', 'example');

test('the example spec parses into a graph with frontend and backend nodes', async () => {
  const appGraph = await new SemanticParser().parseProject(example);
  const nodes = appGraph.getGraph().nodes();

  assert.ok(nodes.length > 0, 'expected at least one node');
  assert.ok(nodes.some(id => id.startsWith('frontend')), 'expected a frontend node, got ' + nodes.join(', '));
  assert.ok(nodes.some(id => id.startsWith('backend')), 'expected a backend node, got ' + nodes.join(', '));
});

test('the design system from public/design.md reaches the graph', async () => {
  const appGraph = await new SemanticParser().parseProject(example);
  assert.ok(appGraph.designSystem, 'designSystem should be set');
  assert.ok(Object.keys(appGraph.designSystem).length > 0, 'design system should have keys');
});

test('toSemanticYAML round-trips through a YAML dump', async () => {
  const yaml = require('js-yaml');
  const appGraph = await new SemanticParser().parseProject(example);
  const doc = yaml.load(appGraph.toSemanticYAML());

  assert.ok(doc.app);
  assert.ok(Array.isArray(doc.nodes));
  assert.strictEqual(doc.nodes.length, appGraph.getGraph().nodes().length);
});
