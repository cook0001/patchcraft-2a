# PatchCraft 2A

Local-first desktop software suite for firearm recordkeeping, interior ballistics simulation, and cartridge CAD, built with Tauri v2, Rust, and React.

Website and downloads: [2a.patchcraft.dev](https://2a.patchcraft.dev/) ([ArmoryVault](https://2a.patchcraft.dev/armoryvault.html) · [LoadBench](https://2a.patchcraft.dev/loadbench.html) · [Wildcat Studio](https://2a.patchcraft.dev/wildcat-studio.html))

## Applications

| App | Directory | Release Tag Prefix | Description |
| --- | --- | --- | --- |
| [ArmoryVault](apps/armoryvault/README.md) | `apps/armoryvault` | `armoryvault-vX.Y.Z` | Offline encrypted firearm, ammunition, and compliance vault (Argon2id + AES-256-GCM + in-memory SQLite) |
| [LoadBench](apps/loadbench/README.md) | `apps/loadbench` | `loadbench-vX.Y.Z` | Interior ballistics and propellant thermodynamic simulation workbench (RK4 solver) |
| [Wildcat Studio](apps/wildcat-studio/README.md) | `apps/wildcat-studio` | `wildcat-studio-vX.Y.Z` | Desktop cartridge CAD, chamber reamer modeling, and internal volumetrics suite |

## Development

Each application under `apps/<name>` is self-contained with its own `package.json` and `src-tauri/Cargo.toml`:

```sh
cd apps/armoryvault   # or apps/loadbench, apps/wildcat-studio
npm ci
npm run qc
cargo test --manifest-path src-tauri/Cargo.toml
```

## Releases

Applications are versioned and released independently with per-app tags (`armoryvault-vX.Y.Z`, `loadbench-vX.Y.Z`, `wildcat-studio-vX.Y.Z`). Signed installers, `SHA256SUMS.txt`, and updater manifests are published to [GitHub Releases](https://github.com/cook0001/patchcraft-2a/releases) and proxied for in-app updates via `updates.patchcraft.dev`.

## Licensing & Safety

Dual-licensed under [CPAL-1.0](LICENSE) and PatchCraft Commercial Licenses ([COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md)). See [NOTICE](NOTICE), [TRADEMARKS.md](TRADEMARKS.md), [SECURITY.md](SECURITY.md), and [docs/DISCLAIMER.md](docs/DISCLAIMER.md).
