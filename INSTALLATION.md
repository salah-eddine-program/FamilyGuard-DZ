# FamilyGuard DZ — setup and Windows installer

> **Status:** The Windows x64 NSIS build completed successfully in GitHub Actions. The installer is available locally at `release/FamilyGuard DZ Setup 0.1.0.exe`; manual installation and runtime testing on Windows 10/11 remain outstanding.

## Windows development prerequisites

Install Node.js 22 or newer, npm, and Git. Clone or extract the source project and open a terminal in its root folder. Run:

```powershell
npm install
npm run typecheck
npm test
npm run build
npm run desktop:dev
```

The desktop development script rebuilds the native SQLite and Argon2 modules for the Electron ABI. The test pre-script rebuilds them for the host Node ABI. If switching between Electron and Node tooling manually, rerun the appropriate script rather than copying native `.node` binaries between runtimes.

## Build a Windows installer locally

On a Windows x64 build machine, run:

```powershell
npm install
npm run desktop:build
```

Electron Builder is configured for an NSIS installer that permits choosing the install directory and creates Start Menu/Desktop shortcuts. The repository workflow `.github/workflows/windows-installer.yml` performs type-checking, tests, app build, packaging, then uploads the setup file as a 30-day GitHub Actions artifact. Successful build: [Actions run 50191778135](https://github.com/salah-eddine-program/FamilyGuard-DZ/actions/runs/50191778135). SHA-256: `599757f7d7b9ef0ebf4e870f09a0fdcf5ebd2d3cbeda454998df86b9bddaa763`. Electron Builder logged an x64 NSIS target; the installer launcher itself is a PE32 NSIS bootstrapper. The application was not manually smoke-tested on Windows. Signing and the app icon are pending. Before production release, verify installation, first-run registration, login, app launch after reboot, database persistence, uninstall behavior, and a clean reinstall on Windows 10 and Windows 11.

## Build verification limits

Linux packaging was not used to produce the Windows setup file because NSIS packaging there requires Wine. The Windows CI runner is the supported build route. CI success verifies that the installer was generated and uploaded; it does not establish that the installer was manually exercised on Windows. The application is unsigned, so Windows SmartScreen may display an unknown-publisher warning.

## First run

The current application asks the administrator to create a local account using an email address, display name, and password of at least 12 characters. The account and password verifier stay on the local device. Password reset and additional parent accounts are not available yet. Network protection is unconfigured and does not block access. Do not enter router credentials; no ZTE adapter is available in this build.
