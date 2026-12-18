# Phase 2 report — local account and SQLite foundation

## Files created or changed
- `src/main/services/database.ts`: per-user SQLite file, WAL mode, foreign keys, `users` and `audit_logs` tables.
- `src/main/services/auth.ts`: first-local-admin registration, login/logout, email/password validation, Argon2id password verification, in-memory process session, and audit events.
- `src/main/index.ts`: registered main-process auth IPC handlers.
- `src/preload/index.ts` and `src/renderer/global.d.ts`: typed allowlisted auth bridge; no raw `ipcRenderer` object is exposed.
- `src/renderer/AuthGate.tsx`, `src/renderer/main.tsx`, `src/renderer/App.tsx`, `src/renderer/style.css`: first-run registration, login, logout, Arabic dashboard and explicit network-unconfigured state.
- `tests/auth.test.ts`, `tests/architecture.test.ts`: SQLite/account and Electron-boundary tests.
- `package.json` / `package-lock.json`: Electron 45, native dependency rebuild scripts and updated build tooling. `better-sqlite3` was upgraded to 13.2.0 to support the Electron 45 ABI.
- `docs/ARCHITECTURE.md` revised to distinguish implemented tables/channels from planned ones.
- `.github/workflows/windows-installer.yml`: Windows x64 workflow for type-checking, tests, application build, NSIS packaging, and setup-artifact upload.
- `INSTALLATION.md`: documents the CI artifact route and distinguishes packaging success from manual Windows acceptance testing.

## Functions working
- The first household administrator can register locally; the current implementation intentionally permits one administrator account per local installation.
- The account is stored in SQLite under Electron's user-data directory. The password is not stored in plaintext: an Argon2id verifier is created using a fresh random salt.
- Login checks credentials; logout clears the in-process authenticated user. Login and account lifecycle events are written to the local audit table.
- The user can close/reopen the app and log in again. Session tokens are not persisted; a new app process requires login.
- Dashboard status values are unknown/unavailable until a real network integration exists. Setup screens/routes that are not implemented are disabled.

## Tests and results
- `npm run typecheck`: passed for renderer and Electron processes.
- `npm test`: 2 test files, 7 tests passed (3 architecture/security checks and 4 authentication/SQLite checks, including concurrent first-run account creation).
- `npm run build`: passed; output includes Electron main and preload bundles plus current Vite renderer files.
- `npx electron-rebuild -f -w better-sqlite3,argon2`: passed against Electron 45 after the SQLite driver upgrade. The test pre-script restores native modules to the host Node ABI, and the tests pass afterward.
- `npm audit`: 1 high and 12 moderate advisories remain in the development/build dependency tree (`tar` is the high item); production dependencies report 0 vulnerabilities. A forced `tar` 8 override was tested but broke node-gyp's streaming extraction path, so it was removed. Resolve this toolchain advisory before a production release.
- Windows GitHub Actions run `50191778135` completed successfully: type-check, 7 tests, app build, x64 NSIS packaging, and artifact upload all passed. The downloaded installer is `release/FamilyGuard DZ Setup 0.1.0.exe` (133,350,907 bytes); its MZ/PE structure and NSIS signature were verified. Electron Builder logged target `archs=x64`; the NSIS bootstrapper itself is PE32. SHA-256: `599757f7d7b9ef0ebf4e870f09a0fdcf5ebd2d3cbeda454998df86b9bddaa763`. Linux NSIS packaging is not used because Wine is unavailable.

## Remaining problems
Password reset, second parent account, role-based permissions, data backup, household profiles, device discovery/assignment, reports, scheduled limits, website rules, notifications, remote access, ZTE adapter, and a real gateway are not implemented. SQLite data-at-rest encryption is not implemented. Although packaging succeeded, the Electron UI and installer have not been manually smoke-tested on Windows. The router model and firmware are unknown.

## Next step
Implement family profile and device data model plus truthful local network/gateway discovery contracts. Do not claim network controls until a compatible authorized gateway confirms enforcement. Resolve the remaining moderate packaging advisories before a production release.
