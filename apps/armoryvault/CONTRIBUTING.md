# Contributing to ArmoryVault

Contributions are welcome under the [CPAL-1.0 License](LICENSE) (with commercial dual-licensing in [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md)).

## Guidelines

- Keep vault data local and encrypted. Never add telemetry, analytics, or unrequested outbound network calls.
- Fix bugs at the root cause rather than adding silent fallbacks or masking invalid state.
- Use `lucide-react` or crisp vector SVGs for UI iconography rather than raw OS emoji.
- Keep pull requests focused and include unit tests for backend or frontend behavior changes.

## Development Setup

```bash
git clone https://github.com/cook0001/armoryvault-source.git
cd armoryvault-source
npm install
npm run tauri:dev
```

## Verification Before Opening a PR

Run both frontend and Rust checks locally:

```bash
npm run qc
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```

## Submitting Changes

1. Branch from `main`: `git checkout -b fix/short-description` or `feat/short-description`.
2. Add a concise entry under `## [Unreleased]` in `CHANGELOG.md`.
3. Open a pull request against `main` describing the root cause or motivation and the checks you ran.

## Licensing & Developer Certificate of Origin (DCO)

By submitting a pull request or contribution to this repository, you certify that your submission complies with the [Developer Certificate of Origin (DCO 1.1)](https://developercertificate.org/) (please include a `Signed-off-by: Your Name <email>` trailer on commits), and you agree that your contribution is licensed to Daniel Cook (d/b/a PatchCraft) and all recipients under the repository's [CPAL-1.0 License](LICENSE) and may also be included in commercial dual-licensed distributions offered under [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
