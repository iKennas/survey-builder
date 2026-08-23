# survey-builder

Typeform-style survey builder: **drag/reorder fields**, **conditional logic**, **embed snippet**, and **response bar charts**.

React frontend + Express API with an in-memory store.

## Run

```bash
npm install
npm run dev
```

- Builder UI: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:4001](http://localhost:4001)

Publish a survey, fill it out, then open the **charts** tab to see aggregated choice answers.

## Features

| Feature | Implementation |
|---------|----------------|
| Field types | text, choice, rating |
| Conditional logic | show field when another answer equals a value |
| Reorder | move fields up/down in builder |
| Embed | copy iframe snippet |
| Charts | bar counts per choice option |

## Layout

```
server/src/store.ts   Survey schema + conditional visibility
server/src/index.ts   REST API
client/src/App.tsx    Builder + fill + charts UI
```

## Tests

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE).
