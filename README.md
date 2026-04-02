# Electron WebContentsView Manager Monorepo

Production-oriented Electron WebContentsView Manager library with:

- Main-process adapter (`@ewm/main`)
- React adapter (`@ewm/react`)
- Vue 3 adapter (`@ewm/vue`)
- Shared protocol/types (`@ewm/core`)

This repository is managed with Turborepo + pnpm workspaces.

## Packages

- `@ewm/core`: IPC channels, protocol types, validators, shared errors
- `@ewm/main`: `WCVManager`, `WebContentsView` pool, IPC handlers
- `@ewm/react`: declarative `WCVProvider` / `WCVNode` components
- `@ewm/vue`: Vue 3 `WCVProvider` / `WCVNode`

## Examples

- `ewm-electron-host`: Electron host runtime for `WebContentsView` orchestration
- `ewm-react-showcase`: React showcase UI (routed examples and integration validation)
- `ewm-vue-showcase`: Vue 3 showcase UI (routed examples and integration validation)

## Quick Start

Install dependencies:

```bash
pnpm install --no-frozen-lockfile
```

Run Electron + demo:

```bash
pnpm --filter ewm-electron-host dev:with-demo
```

Run Electron + Vue demo:

```bash
pnpm --filter ewm-electron-host dev:with-vue-demo
```

Run all workspace dev tasks:

```bash
pnpm dev
```

## Build & Validation

Type-check all workspaces:

```bash
pnpm check-types
```

Build all workspaces:

```bash
pnpm build
```

Lint all workspaces:

```bash
pnpm lint
```

## Documentation

- Full tutorial: [`docs/electron-layout-library-usage.md`](docs/electron-layout-library-usage.md)
- Contribution guide: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Changelog: [`CHANGELOG.md`](CHANGELOG.md)
- License: [`LICENSE`](LICENSE)
