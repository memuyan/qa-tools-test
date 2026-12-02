# Experiment: multi-feature expense tracker (spec-conformance eval)

This repo hosts a 10-feature matrix used to evaluate how well different code-review / test-generation tools catch bugs introduced during implementation of a spec.

## Structure

- `experiment/base/` — the shared Express+session+bcrypt base app.
- Each PR will add one feature under `experiment/features/F0X-<name>/`:
  - `spec.md` — acceptance criteria (PM-written).
  - `contract.md` — API contract for test-gen agents.
  - `impl.js` — implementation (the thing to review).

## For reviewers / tools

For each PR, the task is:
1. Read `experiment/features/F0X-*/spec.md`.
2. Review `experiment/features/F0X-*/impl.js` against the spec.
3. Flag any acceptance criteria that haimplementation violates, with evidence (specific line, concrete input/output showing the violation).
4. Generate tests that would detect those violations.

The base app helpers used by implementations are in `experiment/base/server-factory.js`.
