# Security status

## Implemented application protections

The Electron renderer has Node integration disabled, context isolation and sandboxing enabled, and a restrictive CSP. The preload exposes only named account calls and does not expose raw Electron IPC. Email and password input validation occurs in the main process. Passwords are stored as Argon2id verifiers with unique cryptographically random salts; audit events record initial account creation, login and logout. The renderer never receives database access.

## Windows release signing (0.1.1 preparation)

The source is staged at version 0.1.1, but no certificate is available, so there is no signed 0.1.1 installer or public release yet. Electron Builder is configured to fail a Windows installer build when signing credentials are missing, and to sign `.exe`, `.dll`, and `.node` files with SHA-256 and an RFC 3161 timestamp. The tag-based release workflow verifies the signatures, common publisher identity, x64 application PE, and installer SHA-256 before publishing.

The PFX and password must be stored only as secrets in a protected GitHub Actions environment named `release-signing`; never add a certificate, private key, password, or base64-encoded certificate to the repository or logs. Release workflow setup and acceptance tests are documented in `docs/WINDOWS-RELEASE-0.1.1.md`. Defender, SmartScreen, Smart App Control, firewall rules, and Windows security policies must not be disabled or bypassed. A valid signature does not guarantee that SmartScreen reputation warnings disappear immediately for a new release.

## Not yet implemented / not yet validated

SQLite records are not encrypted at rest. There is one local admin account, no password-reset flow, no second-parent account, no role model, no OS keychain-backed session tokens, no remote access, no router secret storage, and no backup/restore. Login sessions are in memory only and end when the application exits. The application has not received a Windows security review. The new 0.1.1 installer has not yet been built or tested; Windows 10 and Windows 11 client compatibility remains unverified.

## Network security boundary

The application currently performs no router login, credential guessing, configuration changes, filtering, or usage surveillance. It does not intercept HTTPS, install certificates, inspect private communications, or collect keystrokes. A future router adapter must use documented, authenticated model-specific APIs and must report unsupported capabilities explicitly. Public exposure of router administration interfaces is not supported.

## Dependency audit

At the current lockfile audit, one high-severity and 12 moderate advisories remain in transitive development/build dependencies; the high item is `tar` in the node-gyp/build chain. Production dependencies report zero vulnerabilities. A `tar` 8 override was tested and removed because it broke node-gyp's streaming archive extraction. Re-run `npm audit` before each release and clear or formally review these findings before publishing an installer.
