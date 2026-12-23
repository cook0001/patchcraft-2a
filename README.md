# LoadBench

LoadBench is a desktop interior ballistics simulator and reloading calculation workbench built with React, TypeScript, and Tauri v2. It models chamber gas pressure, projectile bore acceleration, burn progression, barrel transit time, recoil, gyroscopic stability, and downrange trajectories locally on your machine.

Website and signed downloads: [2a.patchcraft.dev/#loadbench](https://2a.patchcraft.dev/#loadbench)

## Capabilities

- 4th-order Runge-Kutta (RK4) interior ballistics solver using the Noble-Abel equation of state, Vieille combustion law with propellant grain form functions, and Lagrange gas inertia scaling.
- Built-in reference catalogs covering 385 cartridges (SAAMI, CIP, and Wildcats), 181 smokeless propellants, 1,120 projectiles across 27 manufacturers, and 109 centerfire primers across 15 manufacturers.
- Exterior ballistics calculator integrating BRL G1 and G7 Mach-vs-Cd drag tables with iterative zero-angle convergence and atmospheric density scaling.
- Load development tools: Safe Working Range and Charge Solver, Chris Long Optimal Barrel Time (OBT) harmonic nodes, incremental charge ladders, propellant ranking, chronograph Ba truing, barrel cut-down velocity stepping, thermal stability drift, CBTO/jump geometry, VMD powder measure sizing, free recoil dynamics, batch cost analysis, printable monochrome range cards, and QR ammo box labels.
- File interchange for `.loadbench` / `.ldb` recipes, Wildcat Studio `.wildcat` / `.wcs` / `.qdf` cartridge definitions, and quote-aware `.vol` / `.pro` / `.bul` CSV files.

## Architecture

- Frontend & physics core: React 19, TypeScript, Vite 8, CSS, Lucide icons, and double-precision IEEE-754 ballistics solvers in `src/utils/`.
- Desktop runtime: Rust and Tauri v2 (`src-tauri/`) providing native windowing, macOS/Windows/Linux file associations, least-privilege ACL capabilities, strict CSP, and optional non-forced updates from GitHub Releases.

## Development

Prerequisites: Node.js 22+ and Rust stable toolchain.

```bash
# Install frontend dependencies
npm ci

# Run unit tests
npm test

# Typecheck and build production bundle
npm run typecheck
npm run build

# Run local desktop app in development
npm run tauri dev

# Run full local verification suite (TS, Vitest, Vite, Rust fmt/clippy/test)
npm run verify
```

## Release Verification

Signed installers for macOS, Windows, and Linux are published on [GitHub Releases](https://github.com/cook0001/loadbench-source/releases) alongside `SHA256SUMS.txt` and detached signatures. See [SECURITY.md](SECURITY.md) for checksum, Developer ID, GPG, and Minisign verification commands.

## Related Projects

- [PatchCraft 2A & Ballistics Suite](https://2a.patchcraft.dev/) — Documentation and release index for ArmoryVault, LoadBench, and Wildcat Studio.
- [LoadBench Releases & Issue Tracker](https://github.com/cook0001/loadbench-source)
- [Wildcat Studio](https://2a.patchcraft.dev/#wildcat-studio) ([GitHub](https://github.com/cook0001/wildcat-studio)) — 2D/3D cartridge geometry, reamer modeling, and case capacity calculation.
- [ArmoryVault](https://2a.patchcraft.dev/#armoryvault) ([GitHub](https://github.com/cook0001/armoryvault-source)) — Local-first encrypted firearm, ammunition, and compliance vault.

## Safety Notice

All pressure, velocity, and trajectory values are mathematical approximations. Always consult published reloading manuals from component manufacturers, start at least 10% below maximum charges, and read [docs/DISCLAIMER.md](docs/DISCLAIMER.md) before assembling ammunition.

## Support

Support development via [GitHub Sponsors](https://github.com/sponsors/cook0001) or [Ko-fi](https://ko-fi.com/patchcraft).

## License

LoadBench is dual-licensed:

- **Open Source (CPAL-1.0):** Licensed under the [Common Public Attribution License Version 1.0 (CPAL-1.0)](LICENSE). Distributions and External Deployments (including network services) of Covered Code or Modifications must make corresponding Source Code available under CPAL-1.0, preserve Exhibit A notices, and display Exhibit B attribution (`Powered by LoadBench (PatchCraft)`, `Copyright (c) 2026 Daniel Cook (cook0001). All Rights Reserved.`, `https://github.com/cook0001/loadbench-source`).
- **Commercial License:** Closed-source forks, white-labeling, OEM bundling, and attribution waivers are available under a Commercial License from Daniel Cook (d/b/a PatchCraft). See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md) and [patchcraft.dev/licensing/](https://patchcraft.dev/licensing/).

See [NOTICE](NOTICE) (including 17 U.S.C. § 1202 Copyright Management Information notice), [TRADEMARKS.md](TRADEMARKS.md), and [docs/DISCLAIMER.md](docs/DISCLAIMER.md) for trademark boundaries and domain-specific safety/operational disclaimers.
