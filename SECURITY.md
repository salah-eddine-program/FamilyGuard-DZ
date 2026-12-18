# Security status

## Implemented
The Electron renderer has Node integration disabled, context isolation and sandboxing enabled, and a restrictive CSP. The preload exposes only named account calls and does not expose raw Electron IPC. Email and password input validation occurs in the main process. Passwords are stored as Argon2id verifiers with unique cryptographically random salts; audit events record initial account creation, login and logout. The renderer never receives database access.

## Not yet implemented
SQLite records are not encrypted at rest. There is one local admin account, no password-reset flow, no second-parent account, no role model, no OS keychain-backed session tokens, no remote access, no router secret storage, and no backup/restore. Login sessions are in memory only and end when the application exits. The application has not received a Windows security review or installer validation.

## Network security boundary
The application currently performs no router login, credential guessing, configuration changes, filtering, or usage surveillance. It does not intercept HTTPS, install certificates, inspect private communications, or collect keystrokes. A future router adapter must use documented, authenticated model-specific APIs and must report unsupported capabilities explicitly. Public exposure of router administration interfaces is not supported.

## Dependency audit
At the current lockfile audit, one high-severity and 12 moderate advisories remain in transitive development/build dependencies; the high item is `tar` in the node-gyp/build chain. Production dependencies report zero vulnerabilities. A `tar` 8 override was tested and removed because it broke node-gyp's streaming archive extraction. Re-run `npm audit` before each release and clear or formally review these findings before publishing an installer.
