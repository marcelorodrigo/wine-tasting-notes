# Single reactive module store instead of Pinia

v1 has one ephemeral Tasting session shared across three views, with no persistence, server state, or multi-domain store needs. A single Vue reactivity store covers it without adding Pinia.

## Decisions

- `src/stores/tastingSession.ts` exports `createTastingStore()`, which builds reactive state plus actions and computed values, and `useTastingStore()`, which returns the one app-wide instance.
- Tests call `createTastingStore()` for an isolated store. The store delegates visibility, pruning, progress, and answer rules to pure domain modules.
- Store state holds the Tasting session, current step, navigation direction, and the transient colour-prune notice. It holds no DOM APIs, router instance, or display strings.

## Considered Options

- **Pinia**: rejected for v1 because one in-memory session does not need its devtools, plugins, or multi-store structure. It would add a dependency and a layer over rules that belong in pure domain code.
- **Component-local state with provide/inject**: rejected because Results, Tasting, and Home share one session and Back/Edit flows need state that outlives individual screens.

## Consequences

- No Pinia devtools timeline or store persistence exists in v1. Tests cover store behavior directly.
- If the app later grows multiple persistent or server-backed stores, revisit this decision and migrate deliberately.
