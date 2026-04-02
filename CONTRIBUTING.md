# Contributing Guide

Thanks for contributing to this repository.

## Development Requirements

- Node.js `>=18`
- pnpm `10.x`

## Setup

```bash
pnpm install --no-frozen-lockfile
```

## Local Workflow

- Run all dev tasks:
  - `pnpm dev`
- Run Electron demo directly:
  - `pnpm --filter ewm-electron-host dev:with-demo`

## Quality Gates

Before opening a PR:

```bash
pnpm lint
pnpm check-types
pnpm build
```

## Coding Standards

- TypeScript strictness must be preserved.
- Do not bypass runtime validation in IPC handlers.
- Keep renderer APIs declarative and framework-adapter friendly.
- Add or update docs for user-facing API changes.
- Include tests for protocol/validation behavior changes.

## Pull Request Expectations

- Focus each PR on one logical change.
- Include summary, motivation, and test steps.
- Avoid unrelated refactors in the same PR.
- Keep public APIs backward compatible when possible.

## Reporting Issues

Include:

- environment (OS, Node, pnpm)
- reproduction steps
- expected vs actual behavior
- logs/screenshots when relevant
