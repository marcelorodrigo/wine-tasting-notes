# Framework-free domain and Note profile engine

Tasting rules and Tasting note generation must stay deterministic, fast to test as golden output, and reusable by future Note profiles. Keeping them out of Vue components, stores, and the i18n runtime makes that possible.

## Decisions

- `src/data/` owns static content definitions and stable IDs. `src/domain/` owns pure TypeScript rules for sessions, visibility, progress, note generation, and Markdown serialization. Neither module imports Vue, Vue Router, DOM APIs, browser storage, or `vue-i18n`.
- A Note profile is a pure synchronous function of `TastingSession`, the shared `Lexicon`, a minimal `MessageTranslator`, and the locale. It receives no DOM or global i18n instance and returns a `TastingNoteDocument`; `formatTastingNoteMarkdown` is the only serializer.
- Stores, views, and composables adapt the profile to `vue-i18n` and the browser. Views supply the translator and locale; platform modules handle clipboard, download, and share.

## Considered Options

- **Generate notes inside ResultsView or a composable**: rejected because templates would mix with DOM state and become harder to golden-test and reuse across future profiles.
- **Pass the global `vue-i18n` instance into the profile**: rejected because it couples domain code to the i18n runtime; a `(key, params) => string` translator keeps the contract small and testable.
- **Put domain rules in the store**: rejected because visibility, pruning, and serialization need direct unit tests without reactivity.

## Consequences

- Unit tests cover rules, golden note outputs, determinism, and the profile seam without mounting Vue or a DOM.
- Adding a future Note profile is an additive change to `src/domain/profile/` and the message files.
- UI code must provide the translator adapter and must keep display strings out of stored answers and domain results.
