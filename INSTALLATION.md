# FamilyGuard DZ — setup and Windows release

> **Current state:** Source metadata is staged at version `0.1.1`, but no signed 0.1.1 installer has been built, tagged, or published because no trusted code-signing certificate is available. The earlier 0.1.0 NSIS installer is unsigned and is not a substitute for 0.1.1.

## Windows development checks

Install Node.js 22 or newer, npm, and Git. From the project root, run:

```powershell
npm ci
npm run typecheck
npm test
npm run build
```

The desktop development script rebuilds the native SQLite and Argon2 modules for the Electron ABI. The test pre-script rebuilds them for the host Node ABI. If switching between Electron and Node tooling manually, rerun the appropriate script rather than copying native `.node` binaries between runtimes.

## Build a signed Windows installer locally

The Windows x64 Electron Builder configuration now fails closed if a valid signing identity is unavailable. Before running `npm run desktop:build`, set `CSC_LINK` to the PFX certificate path and `CSC_KEY_PASSWORD` through a secure process environment. Do not store either value in the repository, source files, or shared shell history. The expected 0.1.1 filename is `release/FamilyGuard DZ Setup 0.1.1.exe`.

## CI and release procedure

`.github/workflows/windows-installer.yml` runs type-checking, tests, and the production application build on Windows, but deliberately does not create an unsigned installer. `.github/workflows/release-windows-signed.yml` runs only for a version tag and requires the protected `release-signing` environment and its certificate secrets. It checks the tag against `package.json`, signs and verifies the installer plus packaged EXE/DLL/native modules, computes `SHA256SUMS.txt`, and publishes a GitHub Release only after every check passes.

Do not push `v0.1.1` until a trusted certificate is acquired and the secrets/environment are configured. Full setup, secret names, signature checks, checksum verification, and the Windows 10/11 acceptance checklist are documented in `docs/WINDOWS-RELEASE-0.1.1.md`.

## Previous 0.1.0 build

The earlier unsigned x64 NSIS installer was produced by [Actions run 50191778135](https://github.com/salah-eddine-program/FamilyGuard-DZ/actions/runs/50191778135). Its local file is `release/FamilyGuard DZ Setup 0.1.0.exe` and its SHA-256 is `599757f7d7b9ef0ebf4e870f09a0fdcf5ebd2d3cbeda454998df86b9bddaa763`. It was not manually smoke-tested on Windows and does not meet the 0.1.1 signing requirements.

## Windows 10/11 acceptance limitation

Hosted Windows CI checks build and test behavior but does not establish successful installation on Windows client editions. Before claiming Windows 10/11 compatibility, manually test the signed installer on clean x64 Windows 10 and Windows 11 systems with Microsoft Defender, SmartScreen, Smart App Control, and firewall protections left enabled. Do not disable a protection or add a broad exclusion to make installation succeed. A new signed binary can still receive a SmartScreen reputation prompt until sufficient reputation builds.

## First run and feature status

The current application supports local first-admin registration and login. Password reset, additional parent accounts, device discovery, device-to-child assignment, website blocking, schedules, reports, remote administration, and a ZTE router adapter are not implemented. Network protection is unconfigured and does not block access; do not enter router credentials.
