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
- `.github/workflows/windows-installer.yml`: Windows CI checks only; it does not emit an unsigned setup executable.
- `.github/workflows/release-windows-signed.yml`: tag-gated signed release pipeline requiring a protected signing environment; no release tag was created.
- `INSTALLATION.md`: distinguishes the earlier unsigned 0.1.0 installer from the unreleased 0.1.1 signing preparation.
- `SECURITY.md`, `.gitignore`, and `docs/WINDOWS-RELEASE-0.1.1.md`: document certificate secrecy, prevent common PFX/P12 files from being committed, and define release/acceptance checks.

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

## FamilyGuard DZ 0.1.1 release preparation (not released)

- `package.json` and `package-lock.json` version metadata are staged at `0.1.1`; no `v0.1.1` tag, signed installer, or GitHub Release has been created.
- Windows signing is fail-closed (`forceCodeSigning`); Electron Builder is configured for Authenticode signatures on EXE files and additional `.dll` / `.node` files, SHA-256 signing, and RFC 3161 timestamping.
- The signed workflow validates the protected PFX secret and Code Signing EKU, checks x64 PE architecture, verifies Authenticode status/timestamp/consistent signer for the installer and packaged PE files, writes a SHA-256 manifest, and publishes only after verification.
- Added `docs/WINDOWS-RELEASE-0.1.1.md` and updated `INSTALLATION.md` / `SECURITY.md`. `.pfx` and `.p12` files are excluded from Git.
- The user has no certificate yet. Therefore the signed release workflow cannot be run, and no claim is made that a signed installer exists. The workflow requires GitHub Environment secrets `FAMILYGUARD_SIGNING_PFX_BASE64` and `FAMILYGUARD_SIGNING_PFX_PASSWORD` in the protected `release-signing` environment.
- Windows 10/11 client installation and runtime acceptance remain pending. CI on a hosted Windows runner is not treated as proof of client-edition compatibility. SmartScreen/Defender remain enabled; a valid signature may still show an initial reputation warning.
- Validation after these changes: `npm run typecheck` passed; `npm test` passed (7/7); `npm run build` passed; `actionlint` reported zero errors for both workflows. A signed packaging run was intentionally not attempted without a certificate, and no 0.1.1 installer has been generated.
