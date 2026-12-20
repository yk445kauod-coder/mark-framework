# Mark

A markdown-first compiler that turns a declarative spec into a React application.

> **Status: experimental.** Around 770 lines of code. It parses a markdown app spec, builds
> an app graph and emits React source. It is a working prototype, not a production
> framework.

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
npm install
node cli/mark.js compile ./example
node cli/mark-v3.js build ./example -o ./dist
```

## Status

Experimental. No tests, no versioning guarantees, and the generated output is checked into
`example/` only as a reference. Expect to read the source before you rely on it.

## License

MIT. See [LICENSE](LICENSE).
