# Client-side static SPA with a memory-only Tasting session

v1 records a Tasting session, generates a Tasting note locally, and offers Copy, Download, and Share. It needs no server, account, saved library, or network call. Build it as a client-side static SPA with Vite, Vue 3.5+, TypeScript, Tailwind CSS v4, ui-sdk, Vue Router, and `vue-i18n`, and keep the session in memory.

## Decisions

- The app is a static SPA with hash routing and no SSR, backend, API, accounts, analytics, or runtime network requests.
- A Tasting session lives only in memory. Refreshing, leaving the app, or navigating back to Home discards it. Only the theme preference persists, under `wtn-theme` in `localStorage` via ui-sdk preferences.
- v1 excludes PWA, service worker, offline cache, installability manifest, saved notes, shareable URL links, and URL-encoded session state. These boundaries are deliberate, not unfinished work.

## Considered Options

- **SSR framework or backend**: rejected because generation is deterministic and local, no feature in v1 needs a server, and a static host is cheaper to run and test.
- **Persisted or URL-shareable sessions**: rejected for v1 because no saved-notes library or shareable links are in scope; adding persistence would introduce storage shape, migration, and privacy decisions the product has not made.
- **PWA/offline support**: rejected for v1; it adds a service worker lifecycle and cache invalidation work without a v1 requirement.

## Consequences

- Any HTTPS static host can serve `dist/` without rewrite rules.
- Clipboard and Web Share require a secure context, so HTTPS is mandatory in production.
- A future saved-notes or sync feature changes the storage and data model and needs a new ADR.
