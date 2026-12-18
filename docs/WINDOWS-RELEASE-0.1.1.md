# FamilyGuard DZ 0.1.1 — Windows release preparation

## Current state

The source package and lockfile are staged at version `0.1.1`. This is release preparation only: **no 0.1.1 installer has been signed, built, tagged, or published** because a trusted code-signing certificate is not available yet. The existing 0.1.0 installer is unsigned and is not a substitute for this release.

The normal Windows workflow runs type-checking, tests, and a production build, but does not emit an installer. The signed release workflow runs only when a `v*` tag is pushed, and checks that the tag exactly matches `package.json`. It then requires a valid certificate, builds the x64 NSIS installer, verifies signatures and architecture, creates a SHA-256 manifest, and only then creates a GitHub Release. Do not create `v0.1.1` until the signing environment and Windows acceptance checks are ready.

## Certificate setup required before release

The current CI signing path expects a trusted Authenticode code-signing certificate exported as a password-protected PFX/P12 containing its private key. Obtain it from a trusted certificate authority after its publisher-identity checks. A self-signed certificate does not satisfy the trusted-publisher requirement. This workflow path is for a file-based OV-style certificate; EV hardware-token or Microsoft Artifact Signing deployments need their corresponding signing integration instead.

In GitHub repository settings, create a protected Actions environment named `release-signing`. Require an authorized reviewer for deployments and restrict tag/release permissions according to the repository's access policy. Store these environment secrets there:

- `FAMILYGUARD_SIGNING_PFX_BASE64`: base64 encoding of the password-protected PFX bytes.
- `FAMILYGUARD_SIGNING_PFX_PASSWORD`: the PFX password.

Never commit a PFX/P12, private key, password, or base64-encoded certificate to the repository; never paste them in an issue, chat, workflow log, or release asset. The workflow writes the certificate only to the ephemeral runner's temporary directory and removes it when that runner is destroyed. Keep signing access limited to the protected environment.

## Signing and integrity checks

The Electron Builder Windows configuration fails closed when signing credentials are absent (`forceCodeSigning`). It explicitly includes `.dll` and `.node` in addition to executables, signs with SHA-256, and uses an RFC 3161 timestamp server. The release workflow rejects an invalid/expired certificate or one without the Code Signing EKU, checks that the application executable is x64, and verifies that every packaged `.exe`, `.dll`, and `.node` plus the final NSIS installer has a valid Authenticode signature, timestamp, and consistent publisher certificate. If a file is unsigned, altered, signed by a different identity, or invalid, release creation stops.

After signature checks, the workflow computes the installer's SHA-256 digest and publishes it next to the installer as `SHA256SUMS.txt`. Consumers can recompute the digest after download. A signature validates a file's publisher/integrity; the checksum is an additional download-integrity check, not a replacement for signature validation.

## Windows compatibility acceptance

The hosted `windows-latest` runner validates the build environment but is not a substitute for testing on Windows client editions. Before calling 0.1.1 compatible, install and run the signed installer on real, clean x64 Windows 10 and Windows 11 systems with Microsoft Defender, SmartScreen, and other Windows protections left enabled. Record the edition/build numbers and verify:

1. The installer opens with the expected verified publisher and installs to the selected directory.
2. The app starts, first-run registration and login work, and the desktop/Start Menu shortcuts launch it.
3. User data persists after closing and reopening the app.
4. Uninstall and clean reinstall work.
5. `Get-AuthenticodeSignature` reports `Valid` for the installer and packaged executable/DLL/native-module files, and the publisher identity is the expected one.
6. The downloaded installer matches the published SHA-256 manifest.

SmartScreen reputation is separate from signature validity. A newly published, correctly signed file can still receive an “unrecognized app” prompt while reputation develops. Do not disable SmartScreen, Defender, Smart App Control, firewall settings, or enterprise security policy to install or test the application; if an environment blocks it, stop and investigate the signature, reputation, or policy result.

## References

- [Microsoft: SmartScreen reputation for Windows app developers](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation)
- [Microsoft: SignTool](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool)
- [electron-builder v26: Windows code signing](https://www.electron.build/v26/features/code-signing/code-signing-win)
- [electron-builder v26: Windows build options](https://www.electron.build/v26/docs/win/)
