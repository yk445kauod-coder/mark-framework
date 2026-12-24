# Mark

<p align="center"><img src="brand/banner.svg" alt="Mark - markdown in, React app out" width="100%"></p>

A markdown-first compiler: you write a declarative app spec, it emits a React/Vite
application you can run.

> **Status: experimental.** A working prototype, not a production framework. The
generated app installs and builds (CI proves it on every push); the compiler itself
is small enough to read in one sitting and it does not generate auth, a database
layer, or a backend server.

## How it works

```
markdown spec  ->  semantic parser  ->  app graph  ->  react engine  ->  generated app
```

| File | Role |
|---|---|
| `core/semantic-parser.js`, `core/semantic-parser-v3.js` | Parse `app/`, `backend/` and `public/*.md` into intents |
| `core/app-graph.js`, `core/app-graph-v3.js` | Hold nodes, edges, design tokens, state and routes |
| `core/engines/react-engine.js` | Emit the React/Vite source tree |
| `core/code-generator.js` | Emit the v2 plain-JS sketch |
| `cli/mark.js`, `cli/mark-v3.js` | `mark compile` (v2) and `mark build` (v3) |

## Usage

```bash
npm ci
npm test          # 11 tests
npm run build     # v3 -> ./dist/frontend
npm run compile   # v2 -> ./output
```

Then, for the v3 output:

```bash
cd dist/frontend
npm install
npm run dev       # http://localhost:5173
```

## What the v3 build writes

```
dist/frontend/
  index.html          entry, favicon from the design tokens
  main.jsx            React root
  App.jsx             router, one route per frontend node
  index.css           CSS custom properties from public/design.md
  vite.config.js      vite + @vitejs/plugin-react
  package.json        react, react-dom, react-router-dom, vite, plugin-react
  pages/*.jsx         one component per frontend node, importing what it renders
  components/*.jsx    Card, Button, Input, Navbar, plus components/index.js
  public/favicon.svg  drawn with the primary colour from the spec
```

## What it does not do

The v3 pipeline emits the frontend only. Backend nodes are parsed, appear in the
app graph and are linked to their pages, but no server code is generated; the v2
pipeline (`npm run compile`) emits fixture-backed JS stubs, which is a sketch, not
a backend. There is no auth, no database layer, and no data fetching in the output.
State is plain `useState` seeded from the spec.

## What is tested

`npm test` runs 11 tests: the spec parses into a graph with frontend and backend
nodes, the design system reaches the graph, `toSemanticYAML()` round-trips, the v3
build writes a file per page, every relative import in the output resolves, every
bare import is declared in the generated `package.json`, pages import the
components they render, the design tokens reach `index.css`, and `index.html` only
points at files the build writes.

CI runs `npm ci`, `npm test`, `npm run build`, then installs and builds the
generated app with `vite build`. If the output stops being a runnable app, CI fails.

## Example

`example/` is a two-page spec (an index page and a catalog page) with a design
system and a backend model. It is the input the tests use.

## License

MIT. See [LICENSE](LICENSE).
