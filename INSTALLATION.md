# FamilyGuard DZ — setup notes (development build)

> **Status:** This is a development guide, not an end-user installation guide. A Windows NSIS installer has not yet been validated or delivered.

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

## Build a Windows installer (not yet acceptance-tested)

On a Windows x64 build machine, run:

```powershell
npm install
npm run desktop:build
```

Electron Builder is configured for an NSIS installer that permits choosing the install directory and creates Start Menu/Desktop shortcuts. If successful, the expected artifact name is `release/FamilyGuard DZ Setup 0.1.0.exe`. That path is a configuration expectation, **not evidence that an installer currently exists**. Signing and the app icon are still pending. Before release, verify installation, first-run registration, login, app launch after reboot, database persistence, uninstall behavior, and a clean reinstall on Windows 10 and Windows 11.

## Linux build note

The current sandbox is Linux. Electron Builder successfully staged a Windows application directory, but NSIS packaging ended because Wine is unavailable. No installer from that attempt should be distributed.

## First run

The current application asks the administrator to create a local account using an email address, display name, and password of at least 12 characters. The account and password verifier stay on the local device. Password reset and additional parent accounts are not available yet. Network protection is unconfigured and does not block access. Do not enter router credentials; no ZTE adapter is available in this build.
