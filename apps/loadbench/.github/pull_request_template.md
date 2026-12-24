## Summary & Root Cause

Describe the problem being solved, the underlying root cause, and what this PR changes.

## Type of Change

- [ ] Bug fix
- [ ] Feature or solver improvement
- [ ] Catalog or physics data correction
- [ ] Performance or refactoring
- [ ] UI or styling
- [ ] Build, CI, or dependencies

## Ballistics Safety & Tauri Security Impact

List which solvers, reference catalogs, or desktop security boundaries this change touches (for example: RK4 Noble-Abel/Vieille solver, unit conversions, SAAMI/CIP MAP limits or `src/data/*.json` entries, `ALLOWED_EXTENSIONS`/`MAX_OPEN_FILE_BYTES`, Tauri CSP, `capabilities/default.json` URL allowlists, offline-first boundary, or Minisign updater key) and explain how those invariants remain intact.

## Verification Checklist

- [ ] `npm run typecheck` passes with 0 errors
- [ ] `npm test` passes with all unit tests green
- [ ] `npm run build` succeeds cleanly
- [ ] `cargo fmt --manifest-path src-tauri/Cargo.toml --check` passes
- [ ] `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings` passes
- [ ] `cargo test --manifest-path src-tauri/Cargo.toml` passes
- [ ] `python3 .github/scripts/check_agent_policy.py --root .` passes
- [ ] `python3 -I -W error .github/scripts/test_check_agent_policy.py -v` passes
- [ ] `CHANGELOG.md` updated under `[Unreleased]` (when applicable)

**Not verified locally:** (Explicitly state what could not be verified, such as cross-platform installers or signed updater runs.)

## AI Assistance Disclosure

State honestly whether an AI coding agent was used to draft, analyze, or modify any part of this PR. If yes, note which parts it assisted with and confirm that you reviewed and understand every changed line.

## Pre-Merge Checklist

- [ ] No physics or catalog values were guessed or fabricated.
- [ ] `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, and `.github/CODEOWNERS` are intact.
- [ ] Offline-first boundary, Tauri CSP/ACLs, and pinned updater key remain intact.
- [ ] Unit tests were added or updated for behavioral changes.
