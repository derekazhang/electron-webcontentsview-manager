# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

### Added

- Production-oriented Electron WebContentsView Manager packages:
  - `@ewm/core`
  - `@ewm/main`
  - `@ewm/react`
  - `@ewm/vue`
- React multi-layout demo app with routed layout examples.
- Debug button support on layout nodes with per-node DevTools opening.
- Style injection pipeline from renderer `nodeStyle` to target `WebContentsView` page.
- Open-source project docs:
  - usage tutorial
  - contribution guide
  - license
  - changelog

### Changed

- Electron host now loads dedicated React demo app for renderer layer.
- Debug config API unified into `debug: boolean | object`.
- Vue adapter aligned to React adapter capabilities.

### Fixed

- Preload runtime compatibility issues in Electron.
- Re-render loop triggered by callback identity changes in React adapter.
- Debug button clipping inside nested panel/overflow containers.
- Forced overflow behavior that blocked page scrolling in `WebContentsView`.
