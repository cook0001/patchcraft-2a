# Contributing to Wildcat Studio

Contributions, bug reports, preset corrections, and pull requests are welcome.

## Development Setup

Requirements:

- Node.js 22 LTS and npm
- Rust stable toolchain (`rustc`, `cargo`, `clippy`, `rustfmt`)
- Platform Tauri 2 prerequisites (Xcode Command Line Tools on macOS, WebView2 + MSVC Build Tools on Windows, `libwebkit2gtk-4.1-dev` / `libayatana-appindicator3-dev` / `librsvg2-dev` / `patchelf` / `libssl-dev` on Debian/Ubuntu Linux)

Install dependencies and launch the development build:

```bash
npm ci
npm run tauri dev
```

## Verification Before Opening a Pull Request

Run the local verification suite before submitting changes:

```bash
npm run verify
```

This checks version synchronization across `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml`, TypeScript compilation (`tsc --noEmit`), Vitest unit tests, Vite production bundling, `cargo check`, `cargo clippy -- -D warnings`, `cargo test`, and CSS vendor prefix ordering.

## Cartridge Preset Standards

When adding or correcting a cartridge preset in `src/data/cartridges/`:

- Reference published SAAMI, C.I.P., or verified wildcat reamer print dimensions in inches.
- Ensure `neck_diameter_mouth >= bullet_diameter + 2 * neck_wall_thickness` (except genuine heeled rimfire cartridges).
- Set `extractor_width: 0` on `rimmed` and `rimfire` cases.
- Use SAAMI belt length (`belt_width`, typically `0.220"`) measured from the bolt face (`z = 0`) on `belted` cases.
- Keep `docs/data/cartridges.json` synchronized with `src/data/cartridges/`.

## Reporting Security Issues

Do not open public issues for security vulnerabilities. Follow the private disclosure instructions in [SECURITY.md](SECURITY.md).

## Licensing & Developer Certificate of Origin (DCO)

By submitting a pull request or contribution to this repository, you certify that your submission complies with the [Developer Certificate of Origin (DCO 1.1)](https://developercertificate.org/) (please include a `Signed-off-by: Your Name <email>` trailer on commits), and you agree that your contribution is licensed to Daniel Cook (d/b/a PatchCraft) and all recipients under the repository's [CPAL-1.0 License](LICENSE) and may also be included in commercial dual-licensed distributions offered under [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
