# Wildcat Studio

Desktop cartridge CAD, chamber reamer specification, and internal volumetrics suite built with Tauri 2, Rust, React 19, TypeScript, and Three.js.

This repository is the public home for source code and signed release builds, documented on the PatchCraft 2A & Ballistics Suite site at [2a.patchcraft.dev/#wildcat-studio](https://2a.patchcraft.dev/#wildcat-studio).

## Downloads and Signing

Installers for macOS (Universal: Apple Silicon and Intel), Windows (x64 and ARM64), and Linux (x64 and ARM64: AppImage, `.deb`, `.rpm`) are published on [GitHub Releases](https://github.com/cook0001/wildcat-studio/releases) alongside `SHA256SUMS.txt` and detached signatures.

- In-app updates check `latest.json` via `@tauri-apps/plugin-updater`, verify payloads against the bundled Minisign public key, and relaunch natively.
- macOS Universal builds use Hardened Runtime and Apple Developer ID signing and notarization; Linux packages include GPG signatures (`*.asc`) and `wildcat-studio-signing-key.asc`.

## Architecture

- `src/engine/`: Shared TypeScript geometry and ballistics library covering 1,000-slice composite Simpson volumetric integration, SAAMI/C.I.P. datum headspace and chamber clearance analysis, barrel setback solving, Miller gyroscopic stability and spin drift, beveled extractor grooves, belted case geometry, and parametric projectile profiles (spitzer, tangent, secant, hybrid, round-nose, flat-nose, heeled rimfire, hollow-point cavities, polymer tips, cannelures, and driving bands).
- `src/components/`: Interactive 2D SVG blueprint and cutaway canvas with direct dimension editing, 1:1 physical screen calibration, Three.js PBR 3D viewport with longitudinal cutaway and binary STL export, and print-ready shop drawing sheets.
- `src/data/`: 396 cartridge presets across 11 categories and factory projectile library.
- `src-tauri/`: Tauri 2 Rust host handling async Typst PDF generation, OS print/preview bridges, native file dialogs, desktop document associations, and Minisign-verified auto-updates.

Supported interchange formats include `.wildcat` / `.wcs`, Gordon's Reloading Tool `.grtload`, QuickLOAD `.vol` / `.bul` / `.qdf`, LoadBench `.loadbench` / `.ldb`, RangeStudio `.rsb`, AutoCAD `.dxf`, and binary `.stl`.

## Local Development and Verification

```bash
npm ci
npm run tauri dev
```

Run the full pre-flight check suite (version sync, TypeScript, Vitest, Vite build, `cargo check`, `cargo clippy -D warnings`, `cargo test`, and CSS vendor prefix checks):

```bash
npm run verify
```

## Security and Verification

See [SECURITY.md](SECURITY.md) for vulnerability disclosure instructions and SHA-256, Apple Developer ID, Minisign, and Linux GPG verification commands.

## Reloading and Tooling Safety Notice

All dimensions, water capacity calculations, forming notes, and predicted pressures or trajectories are mathematical approximations for drafting, chamber comparison, and reference. Always verify chamber headspace with physical GO, NO-GO, and FIELD gauges and consult published reloading manuals before chambering barrels or assembling live ammunition.

## Related Projects

- [PatchCraft 2A & Ballistics Suite](https://2a.patchcraft.dev/) — Documentation and release index for ArmoryVault, LoadBench, and Wildcat Studio.
- [ArmoryVault](https://2a.patchcraft.dev/#armoryvault) ([GitHub](https://github.com/cook0001/armoryvault-source)) — Local-first encrypted firearm, ammunition, and compliance vault.
- [LoadBench](https://2a.patchcraft.dev/#loadbench) ([GitHub](https://github.com/cook0001/loadbench-source)) — Desktop RK4 interior ballistics simulator and reloading workbench.

## Support

Support ongoing development on [GitHub Sponsors](https://github.com/sponsors/cook0001) or [Ko-fi](https://ko-fi.com/patchcraft).

## License

Wildcat Studio is dual-licensed:

- **Open Source (CPAL-1.0):** Licensed under the [Common Public Attribution License Version 1.0 (CPAL-1.0)](LICENSE). Distributions and External Deployments (including network services) of Covered Code or Modifications must make corresponding Source Code available under CPAL-1.0, preserve Exhibit A notices, and display Exhibit B attribution (`Powered by Wildcat Studio (PatchCraft)`, `Copyright (c) 2026 Daniel Cook (cook0001). All Rights Reserved.`, `https://github.com/cook0001/wildcat-studio`).
- **Commercial License:** Closed-source forks, white-labeling, OEM bundling, and attribution waivers are available under a Commercial License from Daniel Cook (d/b/a PatchCraft). See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md) and [patchcraft.dev/licensing/](https://patchcraft.dev/licensing/).

See [NOTICE](NOTICE) (including 17 U.S.C. § 1202 Copyright Management Information notice), [TRADEMARKS.md](TRADEMARKS.md), and [docs/DISCLAIMER.md](docs/DISCLAIMER.md) for trademark boundaries and domain-specific safety/operational disclaimers.
