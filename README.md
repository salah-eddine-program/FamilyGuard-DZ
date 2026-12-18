# FamilyGuard DZ

FamilyGuard DZ is a Windows-first parental-control desktop application in active development. The current build provides local administrator registration/login and an Arabic RTL dashboard. Network enforcement is **not active**: a compatible, authorized router or managed gateway must be integrated and confirm enforcement before the app can report controls as active.

## Current implementation status

Implemented: Electron + React + TypeScript foundation, local SQLite account storage, Argon2id password hashing, login/logout and account audit events. Router integration, network discovery, child profiles/devices, website filtering, schedules, usage reports, notifications, remote management and password reset are not implemented. The dashboard labels network figures as unavailable and disables unfinished routes.

## Development

Requires Node.js 22+ and npm.

```sh
npm install
npm run typecheck
npm test          # rebuilds native modules for the local Node test runtime
npm run build
npm run desktop:dev  # rebuilds native modules for Electron, then starts the desktop app
```

Native modules (`better-sqlite3`, `argon2`) require different ABIs for Node/Vitest versus Electron; the provided pre-scripts rebuild them for each runtime. The Windows installer command is `npm run desktop:build` on Windows or a suitably configured build runner. **No verified Windows setup executable is currently delivered.** This Linux sandbox attempted NSIS packaging but lacks Wine, which Electron Builder requires in this environment.

## Security and data

The local database is stored in Electron's per-user application data folder. Password verifiers use Argon2id. SQLite data-at-rest encryption, second parent accounts, password reset, and production-grade data recovery are not implemented. The renderer has no Node integration and communicates only over a small, named authentication IPC bridge. No ZTE model has been assumed.

See [`INSTALLATION.md`](INSTALLATION.md) for development/build steps, [`SECURITY.md`](SECURITY.md) for security status, [`NETWORK_SETUP.md`](NETWORK_SETUP.md) for the router integration boundary, and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) plus the [Phase 1](docs/PHASE-1-REPORT.md) and [Phase 2](docs/PHASE-2-REPORT.md) reports for the stage-by-stage record.
