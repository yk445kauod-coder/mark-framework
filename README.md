# Mark

<p align="center"><img src="brand/banner.svg" alt="Mark - markdown in, React app out" width="100%"></p>

A markdown-first compiler that turns a declarative spec into a React application.

> **Status: experimental.** 768 lines of code plus a 5-test suite. It parses a markdown app
> spec, builds an app graph and emits a React/Vite source tree. It is a working prototype,
> not a production framework.

## How it works

```
markdown spec  ->  semantic-parser  ->  app-graph  ->  react-engine  ->  generated app
```

| File | Role |
|---|---|
| `core/semantic-parser.js`, `core/semantic-parser-v3.js` | Parse the markdown spec |
| `core/app-graph.js`, `core/app-graph-v3.js` | Build the node graph |
| `core/engines/react-engine.js` | Emit React components |
| `core/code-generator.js` | Write files to disk |
| `cli/mark.js`, `cli/mark-v3.js` | `mark compile` and `mark build` |

## Usage

```bash
npm ci
npm test                                  # 5 tests
npm run compile                           # mark v2 output in ./output
npm run build                             # mark v3 output in ./dist/frontend
```

## Status

Experimental. No versioning guarantees, and the generated output in `example/` is only a
reference. Expect to read the source before you rely on it.

What is tested: the parser turns the example into a graph with frontend and backend nodes,
the design system from `public/design.md` reaches the graph, `toSemanticYAML()` round-trips,
and the v3 build writes an `App.jsx` that imports one file per page. CI runs `npm ci`,
`npm test` and `npm run build` on every push.

## License

MIT. See [LICENSE](LICENSE).
