# FamilyGuard DZ — Architecture (Stage 1)

## Product boundary
FamilyGuard DZ is a Windows 10/11 desktop client for a household administrator. Enforcement is only claimed when an authorized compatible router or managed gateway confirms it. The desktop client is not itself a network gateway; closing it must not interrupt a gateway-based policy engine. No ZTE model is assumed.

## Selected initial stack
- Electron + React + TypeScript + Vite for the desktop shell and local UI.
- Local-first SQLite database is implemented for the initial administrator account and authentication audit events; the rest of the household domain schema is still planned.
- Node.js local service and typed REST API for privileged system/network operations; renderer access only through validated IPC.
- Router adapter interface with capability reporting. First adapter remains `unsupported / pending model identification` until documented model and firmware are known.
- Vitest for unit tests, API and adapter contract tests; Playwright for UI smoke tests where runtime supports it.
- electron-builder + NSIS for Windows packaging.

## Trust boundaries
1. Renderer: untrusted presentation layer; no Node integration, no direct filesystem/process/network privilege.
2. Preload: minimal context-isolated bridge. Current bridge exposes only four account operations through named `invoke` channels; raw IPC is not exposed to the renderer.
3. Main/local service: owns database, OS integration and adapter operations. Validate all inputs; no arbitrary command execution.
4. Router/gateway: enforcement point. Only documented authenticated APIs or a user-installed managed gateway. Never expose router admin UI to public internet.
5. Remote access: deferred until identity, key storage, TLS, revocation, audit and gateway lifecycle are implemented. No public relay or remote actions are claimed.

## Router capability contract
Each adapter must expose discovery, identity/firmware information when documented, read capabilities, and explicit unsupported reasons. Mutating operations require explicit admin confirmation and a verified rollback path. Unknown ZTE hardware remains unintegrated; do not probe credentials, exploit firmware, or write configuration speculatively.

## Data model
Implemented tables: `users` (one local administrator on this device) and `audit_logs` (register/login/logout). Passwords are stored as Argon2id verifiers (19 MiB memory, 2 iterations, parallelism 1); the separate salt column is generated from cryptographic random bytes. The remaining household entities—profiles, devices, gateways, usage, schedules, rules, events, notifications, remote sessions and settings—are planned migrations, not implemented tables. No plaintext password or router credential is stored. The current local database is not encrypted at rest; device account protections apply.

## API/IPC boundary
Implemented IPC: `auth:status`, `auth:register`, `auth:login`, and `auth:logout`. Payloads are checked in the main-process auth service. Planned operations: household/profile CRUD; devices.discover/list/assign; router.inspect/capabilities; policy.preview/apply/rollback; reports.query/export; settings.backup/restore. Each mutation must emit an audit record. `policy.apply` must return `unsupported`, `pending_confirmation`, `rejected`, or `confirmed_by_gateway`; UI success follows only the last status.

## Phase gates
- Gate 1 (now): architecture, secure shell, truthful initial status, baseline checks.
- Gate 2: persistent local storage and real authentication, tests before UI claims.
- Gate 3: profiles/devices and discovery with permission and adapter contract tests.
- Gate 4: enforceable website rules and schedules only through confirmed gateway.
- Gate 5: remote access design and independent security tests.
- Gate 6: Windows installer build/signing and installation verification.
