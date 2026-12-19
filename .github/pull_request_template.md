## Summary & Root Cause

Describe the problem being solved, the underlying root cause, and what this PR changes.

## Type of Change

- [ ] Bug fix
- [ ] Cartridge / CAD feature or preset correction
- [ ] Geometry / volumetric calculation change
- [ ] UI / rendering update
- [ ] Build, CI, or dependency update

## Geometry, Preset & Tauri Security Impact

List which engine invariants, presets, or desktop security boundaries this change touches (for example: SAAMI/C.I.P. datum headspace or chamber clearances, 1,000-slice volumetric integration, preset sync with `docs/data/cartridges.json`, offline-first invariant, Tauri CSP/ACLs, or pinned Minisign updater key) and confirm they remain intact.

## Verification Checklist

- [ ] `npm run verify` (version sync, `tsc --noEmit`, Vitest, Vite build, `cargo check`, `cargo clippy -- -D warnings`, `cargo test`, CSS vendor prefixes) passes with zero errors.
- [ ] `python3 .github/scripts/check_agent_policy.py --root .` passes.
- [ ] `python3 -I -W error .github/scripts/test_check_agent_policy.py -v` passes.
- [ ] Updated `docs/data/cartridges.json` if any built-in cartridge preset changed.
- [ ] Verified changes keep the application fully offline with no added telemetry or external network requirements.
- [ ] Updated `CHANGELOG.md` when applicable.

**Not verified locally:** (Explicitly state what could not be verified, such as cross-platform installers or signed updater tests.)

## AI Assistance Disclosure

State honestly whether an AI coding agent was used to draft, analyze, or modify any part of this PR. If yes, note which parts it assisted with and confirm that you reviewed and understand every changed line.

## Pre-Merge Checklist

- [ ] No SAAMI/C.I.P. dimensions or preset specs were guessed or fabricated.
- [ ] `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, and `.github/CODEOWNERS` are intact.
- [ ] Unit tests were added or updated for behavioral changes.
