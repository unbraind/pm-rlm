# Changelog

## Unreleased

### Added

- Require pm 2027.1.2 and register all fields in one call, so the first model run in a large tracker takes seconds ([pm-rlm-add-fields-once](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-add-fields-once.toon))

### Fixed

- Read all items in a project with item types of other packages, so runs work there with pm 2027.1.2 ([pm-rlm-package-types-outside](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-package-types-outside.toon))
- A test fails when telemetry still writes into the folder that it removes ([pm-rlm-test-telemetry](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-test-telemetry.toon))

### Other

- Run a test file on each core of a GitHub runner, so the full suite takes less time ([pm-rlm-parallel-tests](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-parallel-tests.toon))

## 2027.1.2 - 2027-01-02

### Fixed

- Require pm 2026.11.23, because with older versions a command started through the SDK can wait forever ([pm-rlm-minimum-pm](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-minimum-pm.toon))

### Security

- Use a patched glob in the coverage tool ([pm-rlm-glob-15](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-glob-15.toon))

## 2027.1.1 - 2027-01-01

### Fixed

- Adaptive CLI exits zero after model transport failure ([pm-rlm-dsce](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-dsce.toon))
- Resolve CLI model ledger authors from project defaults ([pm-rlm-slrm](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-slrm.toon))

### Other

- Make the pm-rlm README runnable in a fresh project ([pm-rlm-piki](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/tasks/pm-rlm-piki.toon))

### Dependencies

- Bump jscpd ([#174](https://github.com/unbraind/pm-rlm/pull/174))
- Bump minimatch from 11.0.12 to 11.0.31 ([#173](https://github.com/unbraind/pm-rlm/pull/173))

## 2026.12.31 - 2026-12-31

### Dependencies

- Bump the pm-toolchain group across 1 directory with 3 updates ([#170](https://github.com/unbraind/pm-rlm/pull/170))
- Bump ajv ([#171](https://github.com/unbraind/pm-rlm/pull/171))

## 2026.12.30 - 2026-12-30

### Fixed

- Run the Bun gate of CI Deep at quick depth ([pm-rlm-quick-bun-gate](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-quick-bun-gate.toon))

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#167](https://github.com/unbraind/pm-rlm/pull/167))

## 2026.12.29 - 2026-12-29

### Fixed

- A question over the project leaves out items of package types ([pm-rlm-package-types](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-package-types.toon))
- Daily release never publishes: npm reads release-artifact/package.tgz as a GitHub repository ([pm-rlm-49sb](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-49sb.toon)) (recorded late, declared release v2026.11.19)

### Other

- Adopt the released reusable Daily Release caller ([pm-rlm-release-caller-rollout](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/tasks/pm-rlm-release-caller-rollout.toon)) (recorded late, declared release v2026.11.19)
- Use the unbrained commit identity ([pm-rlm-identity-unbrained](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-identity-unbrained.toon)) (recorded late, declared release v2026.11.20)
- Explain every option in the help ([pm-rlm-option-help](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/tasks/pm-rlm-option-help.toon))

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#162](https://github.com/unbraind/pm-rlm/pull/162))

## 2026.12.28 - 2026-12-28

### Other

- Describe the declarations that the docstring check did not see ([pm-rlm-docstrings-after-interfaces](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-docstrings-after-interfaces.toon))

## 2026.12.27 - 2026-12-27

### Dependencies

- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#157](https://github.com/unbraind/pm-rlm/pull/157))

## 2026.12.26 - 2026-12-26

### Fixed

- Changelog automation test starts no telemetry ([pm-rlm-changelog-fixture-telemetry](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-changelog-fixture-telemetry.toon))

## 2026.12.25 - 2026-12-25

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#153](https://github.com/unbraind/pm-rlm/pull/153))

## 2026.12.24 - 2026-12-24

### Fixed

- Authenticate CI release lookups and continue merged releases from their tag ([pm-rlm-ci-token-continuation](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-ci-token-continuation.toon))

### Dependencies

- Bump the dependencies group across 1 directory with 3 updates ([#145](https://github.com/unbraind/pm-rlm/pull/145))
- Bump the pm-toolchain group with 2 updates ([#150](https://github.com/unbraind/pm-rlm/pull/150))

## 2026.12.23 - 2026-12-23

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#148](https://github.com/unbraind/pm-rlm/pull/148))

## 2026.12.22 - 2026-12-22

### Dependencies

- Bump the codeql-action group across 1 directory with 2 updates ([#96](https://github.com/unbraind/pm-rlm/pull/96))

## 2026.12.21 - 2026-12-21

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#144](https://github.com/unbraind/pm-rlm/pull/144))

## 2026.12.20 - 2026-12-20

### Dependencies

- Bump unbraind/pm-ops/.github/workflows/daily-release.yml ([#142](https://github.com/unbraind/pm-rlm/pull/142))
- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#141](https://github.com/unbraind/pm-rlm/pull/141))

## 2026.12.16 - 2026-12-16

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#139](https://github.com/unbraind/pm-rlm/pull/139))

## 2026.12.15 - 2026-12-15

### Dependencies

- Bump the dependencies group across 1 directory with 2 updates ([#137](https://github.com/unbraind/pm-rlm/pull/137))
- Bump the pm-toolchain group with 2 updates ([#136](https://github.com/unbraind/pm-rlm/pull/136))

## 2026.12.14 - 2026-12-14

### Dependencies

- Bump @types/node ([#134](https://github.com/unbraind/pm-rlm/pull/134))

## 2026.12.13 - 2026-12-13

### Security

- Clear the moderate glob advisories in the development dependency graph ([pm-rlm-5di5](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/tasks/pm-rlm-5di5.toon))

### Dependencies

- Bump unbraind/pm-ops/.github/workflows/daily-release.yml ([#133](https://github.com/unbraind/pm-rlm/pull/133))
- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#132](https://github.com/unbraind/pm-rlm/pull/132))

## 2026.12.11 - 2026-12-12

### Fixed

- Daily release OIDC preflight returns package not found for published pm-rlm ([pm-rlm-github-dfe63798395a-69](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-github-dfe63798395a-69.toon))

### Closed

- Closed: Daily gated issue sync is failing ([pm-rlm-github-dfe63798395a-119](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-github-dfe63798395a-119.toon))

### Dependencies

- Bump the pm-toolchain group across 1 directory with 3 updates ([#121](https://github.com/unbraind/pm-rlm/pull/121))

## 2026.12.7 - 2026-12-07

### Dependencies

- Bump the dependencies group with 2 updates ([#122](https://github.com/unbraind/pm-rlm/pull/122))

## 2026.12.6 - 2026-12-06

### Dependencies

- Bump actions/setup-node from 7.1.0 to 7.2.0 ([#118](https://github.com/unbraind/pm-rlm/pull/118))
- Bump unbraind/pm-ops/.github/workflows/daily-release.yml ([#117](https://github.com/unbraind/pm-rlm/pull/117))
- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#116](https://github.com/unbraind/pm-rlm/pull/116))

## 2026.12.5 - 2026-12-05

### Dependencies

- Bump pm-changelog ([#115](https://github.com/unbraind/pm-rlm/pull/115))
- Bump @unbrained/pm-cli ([#113](https://github.com/unbraind/pm-rlm/pull/113))

## 2026.12.3 - 2026-12-03

### Dependencies

- Bump @unbrained/pm-cli ([#111](https://github.com/unbraind/pm-rlm/pull/111))
- Bump the dependencies group across 1 directory with 2 updates ([#109](https://github.com/unbraind/pm-rlm/pull/109))
- Bump cross-spawn from 7.0.6 to 7.1.2 ([#110](https://github.com/unbraind/pm-rlm/pull/110))
- Bump the pm-toolchain group with 2 updates ([#108](https://github.com/unbraind/pm-rlm/pull/108))

## 2026.11.30 - 2026-11-30

### Dependencies

- Bump the pm-toolchain group across 1 directory with 3 updates ([#107](https://github.com/unbraind/pm-rlm/pull/107))
- Bump unbraind/pm-ops/.github/workflows/daily-release.yml from 2026.11.22 to 2026.11.24 ([#102](https://github.com/unbraind/pm-rlm/pull/102))

## 2026.11.26 - 2026-11-26

### Dependencies

- Bump unbraind/pm-ops/.github/workflows/daily-release.yml from 2026.11.18 to 2026.11.22 ([#97](https://github.com/unbraind/pm-rlm/pull/97))

## 2026.11.24 - 2026-11-24

### Other

- Keep published dependency updates in the generated changelog ([pm-rlm-sanx](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-sanx.toon))

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#93](https://github.com/unbraind/pm-rlm/pull/93))

## 2026.11.23 - 2026-11-23

### Dependencies

- Bump the pm-toolchain group with 3 updates ([#90](https://github.com/unbraind/pm-rlm/pull/90))

## 2026.11.22 - 2026-11-22

### Dependencies

- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#88](https://github.com/unbraind/pm-rlm/pull/88))

## 2026.11.20 - 2026-11-20

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#86](https://github.com/unbraind/pm-rlm/pull/86))
- Bump @unbrained/pm-cli ([#83](https://github.com/unbraind/pm-rlm/pull/83))

## 2026.11.19 - 2026-11-19

### Added

- Verify final answers with executable count membership and equality invariants ([pm-rlm-answer-invariants](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-answer-invariants.toon))
- Repair only unsupported answer components within a fresh budget ([pm-rlm-repair-runs](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-repair-runs.toon))
- Make the 2026.10.23 pm toolchain bump pass: regenerate the changelog with the new Closed section ([pm-rlm-tc1023](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-tc1023.toon))
- Reuse explicitly selected verified subanswers across runs ([pm-rlm-bx9v](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-bx9v.toon))
- Measured public tracker aggregation evaluation ([pm-rlm-umh4](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-umh4.toon))
- Compare recursive answers with shared-source evidence and reserved budgets ([pm-rlm-disagreement](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-disagreement.toon))
- Answer evidence coverage for declared question components ([pm-rlm-pdtc](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-pdtc.toon))
- Adaptive decomposition with declared budgets ([pm-rlm-b8cs](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-b8cs.toon))
- Bounded local and compatible model adapters ([pm-rlm-du86](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-du86.toon))
- Typed token-budgeted environment ([pm-rlm-nmny](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-nmny.toon))
- Durable SDK call ledger ([pm-rlm-6a8t](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-6a8t.toon))
- Native pm commands and SDK documentation ([pm-rlm-kaht](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-kaht.toon))
- Atomic budgets, crash resume and deterministic replay ([pm-rlm-kgwh](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-kgwh.toon))
- Tolerant action envelopes and corrective refusal feedback ([pm-rlm-v2parse](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-v2parse.toon))
- Typed snapshot aggregation and one measured cloud comparison ([pm-rlm-v2agg](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/features/pm-rlm-v2agg.toon))

### Changed

- Repair the ledger storage revert proof for the toolchain update ([pm-rlm-b602](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-b602.toon))

### Fixed

- Reconcile duplicate ownership of GitHub issue \#5 blocking gated tracker sync ([pm-rlm-9f0x](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-9f0x.toon))
- SDK commit fence delays dead-owner crash recovery beyond the default lock wait ([pm-rlm-sdk-dead-fence](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-sdk-dead-fence.toon))
- Report unknown interrupted child counts and run validation portably ([pm-rlm-cu](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-cu.toon))
- Reduce full-snapshot ledger storage amplification for large repeated runs ([pm-rlm-3isb](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-3isb.toon))
- Record terminal typed failures for child calls ([pm-rlm-k7tv](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-k7tv.toon))
- Align empty response checkpoint validation with engine recovery ([pm-rlm-sr0b](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-sr0b.toon))
- Keep sync changelog regeneration consistent with the release gate ([pm-rlm-sync-changelog](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-sync-changelog.toon))

### Other

- Adopt current pm-cli and regenerate toolchain changelog ([pm-rlm-toolchain-1114b](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-toolchain-1114b.toon))
- Release readiness behind PM_RELEASE_APPROVED ([pm-rlm-release-gate](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-release-gate.toon))
- Verify SDK adoption boundaries for recursive run ownership and scoped reads ([pm-rlm-alp8](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/tasks/pm-rlm-alp8.toon))
- Reconcile stale in-progress tracker records (2026-10-23) ([pm-rlm-reconcile-1023](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-reconcile-1023.toon))
- Adopt revision-safe SDK settings sections ([pm-rlm-sdk-settings](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-sdk-settings.toon))
- Adopt the November 4 pm toolchain contracts ([pm-rlm-toolchain-1104](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/chores/pm-rlm-toolchain-1104.toon))
- Keep packed npm evaluation within its unchanged subprocess bound ([pm-rlm-packed-timing](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/tasks/pm-rlm-packed-timing.toon))

### Closed

- Closed: Dead-owner retry can start a new mutation after its total retry budget expires ([pm-rlm-github-dfe63798395a-37](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-github-dfe63798395a-37.toon))
- Closed: Update fatal-child behavioral revert target after ledger retry wrapper change ([pm-rlm-github-dfe63798395a-38](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-github-dfe63798395a-38.toon))
- Closed: Plain replay skips execution-refusal integrity validation ([pm-rlm-github-dfe63798395a-42](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-github-dfe63798395a-42.toon))
- Closed: Checkpoint validation rejects engine-generated empty response steps and blocks recovery ([pm-rlm-github-dfe63798395a-5](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-github-dfe63798395a-5.toon))
- Closed: Failed recursive child leaves successful runs unreplayable and unrecovered ([pm-rlm-github-dfe63798395a-4](https://github.com/unbraind/pm-rlm/blob/main/.agents/pm/issues/pm-rlm-github-dfe63798395a-4.toon))

### Dependencies

- Bump the pm-toolchain group with 2 updates ([#80](https://github.com/unbraind/pm-rlm/pull/80))
- Bump eslint ([#79](https://github.com/unbraind/pm-rlm/pull/79))
- Bump @unbrained/pm-cli ([#78](https://github.com/unbraind/pm-rlm/pull/78))
- Bump @babel/eslint-parser ([#75](https://github.com/unbraind/pm-rlm/pull/75))
- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#72](https://github.com/unbraind/pm-rlm/pull/72))
- Bump jscpd ([#66](https://github.com/unbraind/pm-rlm/pull/66))
- Bump the pm-toolchain group with 3 updates ([#64](https://github.com/unbraind/pm-rlm/pull/64))
- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#62](https://github.com/unbraind/pm-rlm/pull/62))
- Bump the codeql-action group across 1 directory with 2 updates ([#61](https://github.com/unbraind/pm-rlm/pull/61))
- Bump the pm-toolchain group with 3 updates ([#63](https://github.com/unbraind/pm-rlm/pull/63))
- Bump the pm-toolchain group across 1 directory with 3 updates ([#58](https://github.com/unbraind/pm-rlm/pull/58))
- Bump eslint ([#56](https://github.com/unbraind/pm-rlm/pull/56))
- Bump @types/node ([#51](https://github.com/unbraind/pm-rlm/pull/51))
- Bump the pm-toolchain group with 3 updates ([#50](https://github.com/unbraind/pm-rlm/pull/50))
- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#48](https://github.com/unbraind/pm-rlm/pull/48))
- Bump the pm-toolchain group with 3 updates ([#46](https://github.com/unbraind/pm-rlm/pull/46))
- Bump @unbrained/pm-cli ([#44](https://github.com/unbraind/pm-rlm/pull/44))
- Bump the pm-toolchain group across 1 directory with 3 updates ([#35](https://github.com/unbraind/pm-rlm/pull/35))
- Bump jscpd ([#33](https://github.com/unbraind/pm-rlm/pull/33))
- Bump the pm-toolchain group with 3 updates ([#32](https://github.com/unbraind/pm-rlm/pull/32))
- Bump unbraind/pm-github/.github/workflows/pm-github-sync.yml ([#25](https://github.com/unbraind/pm-rlm/pull/25))
- Bump the codeql-action group with 2 updates ([#24](https://github.com/unbraind/pm-rlm/pull/24))
- Bump fast-uri from 3.1.8 to 3.1.9 ([#21](https://github.com/unbraind/pm-rlm/pull/21))
- Bump the pm-toolchain group with 3 updates ([#17](https://github.com/unbraind/pm-rlm/pull/17))
- Bump the pm-toolchain group with 3 updates ([#16](https://github.com/unbraind/pm-rlm/pull/16))
- Bump the pm-toolchain group with 2 updates ([#12](https://github.com/unbraind/pm-rlm/pull/12))
- Bump eslint ([#11](https://github.com/unbraind/pm-rlm/pull/11))
- Bump pm-ops ([#10](https://github.com/unbraind/pm-rlm/pull/10))
- Bump the pm-toolchain group across 1 directory with 2 updates ([#1](https://github.com/unbraind/pm-rlm/pull/1))
- Bump the codeql-action group with 2 updates ([#3](https://github.com/unbraind/pm-rlm/pull/3))
