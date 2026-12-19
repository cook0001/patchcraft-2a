## Summary & Root Cause

Describe the problem being solved, the underlying root cause, and what this PR changes.

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Security or cryptographic hardening
- [ ] Performance improvement
- [ ] UI styling / layout
- [ ] Build, CI, or dependencies

## Cryptography, Storage & Offline Security Impact

List which security boundaries this change touches (for example: Argon2id/AES-256-GCM envelope encryption, `Zeroizing`/`Drop` key clearing, v2/v3 -> v4 vault migration, `.avenc` `0600` attachment encryption, `.temp_view` `0700` cleanup, `LocalFileProtocol` directory confinement & locked-vault rejection, Tauri CSP/ACLs, pinned updater key, or strict offline/zero-telemetry policy) and explain how those invariants remain intact.

## Verification Checklist

- [ ] `npm run qc` (typecheck, Vitest unit tests, Vite build) passes with zero errors.
- [ ] `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings` passes with zero warnings.
- [ ] `cargo test --manifest-path src-tauri/Cargo.toml` passes.
- [ ] `python3 .github/scripts/check_agent_policy.py --root .` passes.
- [ ] `python3 -I -W error .github/scripts/test_check_agent_policy.py -v` passes.
- [ ] Used `lucide-react` or SVG icons rather than raw OS emoji in UI markup.
- [ ] Confirmed vault data, attachments, and keys remain encrypted locally with no unrequested outbound network calls.
- [ ] Documented notable changes in `CHANGELOG.md` under `[Unreleased]`.

**Not verified locally:** (Explicitly state what could not be verified, such as cross-platform installers or signed updater tests.)

## AI Assistance Disclosure

State honestly whether an AI coding agent was used to draft, analyze, or modify any part of this PR. If yes, note which parts it assisted with and confirm that you reviewed and understand every changed line.

## Pre-Merge Checklist

- [ ] Vault encryption, key zeroization, `LocalFileProtocol` confinement, and offline-first invariants remain intact.
- [ ] `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, and `.github/CODEOWNERS` are intact.
- [ ] Unit tests were added or updated for behavioral changes.
