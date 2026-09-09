# Test Coverage and Confidence Plan

## Purpose

Raise automated-test coverage far enough that agents can change this shared component library with a fast, trustworthy regression signal.

The goal is not merely to execute every line. Tests must fail when a public behaviour, interaction contract, exported type, accessibility contract, or integration surface changes unexpectedly.

## Reporting migration (September 2026)

CI now publishes direct whole-library coverage and Storybook browser execution separately.
The direct stream includes hooks and shared component utilities; it feeds the backlog. `AppSwitcher` is currently unused and kept only for reference, so it is excluded from coverage (see `vitest.config.ts`) rather than tested.
The original combined baseline below is historical and is not comparable to this new scope.
See [Testing Workflows](./testing-workflows.md) for commands, failure semantics and test ownership.
A baseline on the new per-stream scope now exists (see below); numeric gates remain future work, deferred to Phase 6 pending assertion review.

## Baseline

### Current baseline — direct stream (September 2026)

The direct unit/component stream is the gating scope and the source for the backlog. Captured on `task/75076-code-coverage` on 9 September 2026 (`yarn test:coverage:unit`), with the unused `AppSwitcher` excluded:

| Metric     | Covered | Total | Percentage |
| ---------- | ------: | ----: | ---------: |
| Lines      |     598 |   608 |     98.35% |
| Statements |     646 |   659 |     98.02% |
| Branches   |     661 |   721 |     91.67% |
| Functions  |     231 |   238 |     97.05% |

The Storybook browser-execution stream is published separately as a render/smoke signal and is not a gate. Captured the same day (`yarn test:coverage:storybook`), also with `AppSwitcher` excluded: 64.57% lines (421 / 652), 64.09% statements, 65.04% branches, 53.36% functions. Stories with `play` assertions additionally provide behavioural coverage.

The direct stream now clears the final hard floor (95/95/90/90) on every metric. Remaining Phase 3 work is about assertion quality and closing per-file gaps rather than raising the headline percentages.

### Original combined baseline (historical)

The figures below predate the September 2026 reporting split, when a single report combined the jsdom Vitest project with the Storybook browser project. They are retained for context only and are not comparable to the current per-stream scope. Captured on 29 August 2026:

| Metric     | Covered | Total | Percentage |
| ---------- | ------: | ----: | ---------: |
| Lines      |     424 |   672 |     63.09% |
| Statements |     480 |   761 |     63.07% |
| Branches   |     466 |   731 |     63.74% |
| Functions  |     126 |   250 |     50.40% |

At that baseline the largest structural gap was `src/lib/hooks` (25.97% lines, 11.11% branches, 24.24% functions). That gap has since been closed by the Phase 1 hook suite.

## Targets

These are progress checkpoints for the gating direct stream while the suite is being built, not CI gates. Coverage thresholds and the ratchet are deliberately introduced only in the final phase, once the measurements are trustworthy and the substantive test coverage exists.

| Stage                        | Lines | Statements | Branches | Functions |
| ---------------------------- | ----: | ---------: | -------: | --------: |
| Baseline (historical, combined) |   63% |        63% |      63% |       50% |
| Intermediate checkpoint      |   80% |        80% |      75% |       75% |
| Direct stream (9 Sep 2026)   |   98% |        98% |      92% |       97% |
| Final hard floor             |   95% |        95% |      90% |       90% |

The direct stream now clears the final hard floor on every metric. The floor is not yet enforced in CI (Phase 6); the numbers above are the achieved standing, not a gate.

Additional final gates:

- New or changed executable lines: 100% covered
- New or changed branches: 90-100% covered, with any exception explained in the pull request
- Logic-bearing files: at least 80% per-file coverage unless an explicit, documented exclusion applies
- No known flaky unit tests; unit tests must pass on their first attempt
- High-risk changed modules must have behavioural assertions, not smoke coverage alone

Coverage above the final floor remains desirable when it comes from meaningful tests. Global 100% is not a mandatory gate because it can encourage implementation-detail assertions, unreachable-branch tests, and unjustified exclusions.

## Test Ownership

Use the narrowest layer that can verify the contract accurately:

| Concern                                                       | Primary layer                                                        |
| ------------------------------------------------------------- | -------------------------------------------------------------------- |
| Pure functions and store transitions                          | Vitest                                                               |
| Hooks and state orchestration                                 | Vitest with `renderHook` and required providers                      |
| Component state, callbacks, rerenders, and edge cases          | Testing Library component tests                                      |
| Browser rendering, portals, focus, and responsive interaction | Storybook `play` tests in Chromium                                   |
| Routing, app-shell orchestration, and exported `*Obj` helpers | Sandbox Playwright tests                                             |
| CSS and layout regressions                                    | Visual regression tests                                              |
| Roles, names, keyboard access, and common accessibility rules | Component tests, plus Storybook where browser behaviour is material   |
| Public exports and generic/type contracts                     | Build, declaration, and type-contract tests                          |
| Built-package consumption                                     | Consumer smoke test importing from `dist`                            |

A separate `.test.tsx` file is not inherently more valuable than a story test. The deciding factor is whether the test makes a user-observable contract fail when the implementation is wrong.

## Phase 0: Make the Signal Trustworthy

- [x] Name the currently unnamed jsdom Vitest project `unit`.
- [x] Add narrow scripts for unit, component, Storybook, and full coverage runs so agents can get a fast first signal.
- [x] Scope `retry: 2` to the Storybook browser project. Do not retry deterministic unit tests.
- [ ] Add changed-line and changed-branch coverage reporting without making it blocking yet.
- [x] Retain `src/lib/test-utils/**` as an explicit coverage exclusion because its contract is exercised through Playwright.
- [x] Exclude only files that contain no meaningful executable behaviour; every exclusion must include a reason in configuration.
- [x] Remove `tests/dummy.test.ts` once the real unit suite is established.
- [x] Correct `docs/testing-workflows.md`: the documented `test-storybook:update` script and `.storybook/test-runner.ts` snapshot workflow do not currently exist.
- [ ] Decide and document the active visual-regression workflow rather than implying that snapshots are already running.
- [x] Make `yarn build` or a dedicated command explicitly verify TypeScript and generated declarations. `yarn typecheck` (`tsc -p tsconfig.typecheck.json && tsc -p tests/tsconfig.json`) now runs as part of `yarn build`, which both CI pipelines invoke. It covers all of `src` (including stories) and the root `tests/` folder. `playwright/` is not yet gated: `TablePageObj` passes a `Locator` where `TableObj` expects a `Page` — a real fix to the exported testing API, tracked as follow-up.

Exit criteria:

- Coverage changes are visible without blocking work while the suite is being established.
- Unit tests can be run independently and do not retry.
- The testing documentation describes commands and regression layers that actually exist.
- A fresh agent can select the correct test layer without inspecting CI implementation details.

## Phase 1: Establish the Fast Hook Suite

Implement the hook tests in dependency order so later tests can rely on already-proven primitives.

### 1. `useGlobalStore`

- [x] Verify all initial state.
- [x] Verify user, application, sidebar, and active-panel setters.
- [x] Verify pinning and unpinning independently for `top`, `left`, and `right`.
- [x] Reset the Zustand store between tests to prevent order dependence.

### 2. `useChangeHandling`

- [x] Execute a change immediately when clean.
- [x] Hold a requested change when dirty.
- [x] Execute and clear a confirmed change.
- [x] Clear a cancelled change without executing it.
- [x] Confirm safely when no request exists.
- [x] Verify behaviour after `isDirty` changes on rerender.

### 3. `useRequestedState`

- [x] Preserve the initial state.
- [x] Route ordinary updates through `handleChangeRequest`.
- [x] Apply forced updates immediately.
- [x] Call `onStateChange` only after an update is applied.
- [x] Support falsy and object state values.
- [x] Use the latest callbacks after rerender.

### 4. `useConfirmModal` and `useInfoModal`

- [x] Render nothing before a request.
- [x] Render the requested title and message.
- [x] Execute confirm and reset the modal.
- [x] Execute custom cancel and reset the modal.
- [x] Reset on ordinary cancel when no custom callback exists.
- [x] Close and reset the information modal.
- [x] Verify repeated requests use the latest callbacks and content.

### 5. `useSideDrawer`

- [x] Cover each drawer region.
- [x] Open, close, and toggle an unpinned drawer.
- [x] Treat a matching pinned drawer as open.
- [x] Prevent close/toggle from closing a pinned drawer.
- [x] Pin and unpin only the matching drawer.
- [x] Verify focus return when an unpinned drawer closes.

### 6. `useSideDrawerWithDirtyState`

- [x] Delegate ordinary open and close behaviour.
- [x] Reset dirty state only when requested.
- [x] Execute navigation immediately while clean.
- [x] Show the discard modal while dirty.
- [x] Confirm the pending change.
- [x] Cancel without executing the pending change.

### 7. `useToast` and `iconName`

- [x] Map every notification variant to the expected icon.
- [x] Supply default and custom titles.
- [x] Render string, string-array, and progress content.
- [x] Show new notifications and update existing notifications.
- [x] Store completed notifications and replace matching stored IDs.
- [x] Do not store temporary loading or incomplete-progress states.
- [x] Verify auto-close behaviour for success, error, loading, and progress states.

Exit criteria:

- [x] Hook coverage is at least 95% lines and 90% branches/functions.
- [x] The global suite has reached or exceeded the intermediate coverage checkpoint.
- [x] Hook tests run quickly enough to be the default feedback loop for agents editing state logic.

## Phase 2: Protect Branch-Heavy Components

Use focused Testing Library tests as the primary behavioural contract. Add Storybook `play` assertions when the browser environment is material—for example portals, focus management, responsive interactions, or a documented visual state. Avoid duplicating the same callback and state assertions in both layers.

Work in this order:

1. `SideDrawerTabbed`
2. `SideDrawer`
3. `PageHeader`
4. `NotificationDrawer`
5. `BaseCard`
6. `Dropdown`

`AppSwitcher` was previously kept in scope while its future was decided. It is now confirmed unused and retained only for reference, so it is excluded from coverage in `vitest.config.ts`. Re-include and test it if it is ever brought back into use.

For every stateful component, cover the applicable behaviours:

- [ ] Default and alternate rendering
- [ ] Controlled and uncontrolled state
- [ ] User interactions and callback payloads
- [ ] Disabled, loading, empty, and error states
- [ ] Keyboard interaction and focus movement/return
- [ ] Open, close, toggle, pin, and cleanup behaviour
- [ ] Accessible roles, names, and state attributes
- [ ] Prop changes through rerender
- [ ] Absence of callbacks or optional content

Current result (direct stream, 9 September 2026): all non-excluded component source files remain above the 70% per-file floor for statements, branches, functions, and lines. With the unused `AppSwitcher` excluded, the direct unit/component stream reports 98.02% statements, 91.67% branches, 97.05% functions, and 98.35% lines. The earlier combined-suite figures (96.58% lines) predate the September reporting split and are no longer directly comparable.

Exit criteria:

- [x] Each included component above has at least one meaningful behavioural test.
- [x] Each included component above meets the per-file floor.
- [x] Global line and statement coverage is at least 90%, with branches and functions at least 85%.

## Phase 3: Close the Remaining Structural Gaps

- [ ] Use the HTML report to cover remaining meaningful branches in `Table`, `Sidebar`, `SidePanel`, `ExpandablePanel`, `CheckboxCard`, and `ColorSchemeToggle`.
- [x] Add direct coverage for `HeaderMobilePopover` and `MessageBox`.
- [x] Review every file below the per-file floor and either test it or document why it is excluded.
- [ ] Exercise default values, absent optional props, error callbacks, cleanup paths, and all discriminated-union variants.
- [ ] Keep using `build/scripts/testBacklog.cjs` to rank work by coverage gap multiplied by recent churn.

Exit criteria:

- The suite has reached the final 95/95/90/90 target and is ready to be enforced in CI.
- No frequently changed logic-bearing file remains below the per-file floor.
- Coverage reports contain no unexplained zero-percent production files.

## Phase 4: Add Confidence Beyond Coverage

### Mutation testing

- [ ] Introduce mutation testing on a small high-risk module first.
- [ ] Run mutations for changed or high-risk modules in pull requests when runtime permits.
- [ ] Run the broader mutation suite on a schedule.
- [ ] Treat surviving mutations as missing assertions, not merely missing execution.
- [ ] Establish a mutation-score gate after collecting a stable baseline.

### Accessibility

- [ ] Run automated accessibility checks against all eligible Storybook stories.
- [ ] Keep explicit keyboard, focus, role, name, and state assertions for interactive components.
- [ ] Document any rule suppression with a component-specific reason.

### Visual regression

- [ ] Select representative, deterministic stories for visual baselines.
- [ ] Include light/dark schemes and important responsive states where relevant.
- [ ] Avoid unstable dates, generated IDs, animations, and network-dependent content.
- [ ] Make intentional baseline changes visible during review.

### Package contracts

- [ ] Verify the intended exports from `src/lib/main.ts` and `src/lib/testing.ts`.
- [ ] Add compile-time tests for important generic component APIs.
- [ ] Build the package and import its public entrypoints from a small consumer fixture.
- [ ] Verify the exported test helpers against the sandbox through Playwright.

## Phase 5: Operationalise Agent Workflows

CI should provide feedback in increasing order of cost:

1. Unit and hook tests
2. Storybook browser interaction tests
3. Build, type, and declaration checks
4. Sandbox Playwright tests
5. Visual regression and changed-module mutation tests
6. Scheduled full mutation suite

- [ ] Add the expected test layer to component-change guidance in `AGENTS.md`.
- [ ] Publish the churn-weighted test backlog with the coverage report.
- [ ] Require agents to add or update a behavioural test for every bug fix.
- [ ] Require agents to state which public contract their new test protects.
- [ ] Track suite duration and flake rate alongside coverage.
- [ ] Quarantine and repair flaky browser tests rather than making retries the permanent signal.

## Phase 6: Add the Coverage Ratchet

Introduce enforcement only after the preceding phases have made the coverage signal representative, deterministic, and difficult to game.

- [ ] Confirm the full suite is stable across repeated local and CI runs.
- [ ] Confirm coverage exclusions are intentional, minimal, and documented.
- [ ] Set global CI thresholds to the achieved baseline, no lower than 95% lines/statements and 90% branches/functions.
- [ ] Enforce 100% coverage for new or changed executable lines.
- [ ] Enforce 90-100% coverage for new or changed branches, requiring a pull-request explanation for exceptions.
- [ ] Add the 80% per-file floor for logic-bearing files, with explicit documented exceptions.
- [ ] Fail CI on any decrease below the established global, changed-code, or per-file thresholds.
- [ ] Raise thresholds when meaningful tests increase the baseline; never lower them merely to merge a change.
- [ ] Keep mutation score, flake rate, and behavioural review separate from the coverage gate so a high percentage cannot substitute for test quality.

Exit criteria:

- Coverage cannot regress unnoticed.
- New work cannot dilute coverage.
- The thresholds protect an already-valuable suite instead of incentivising placeholder tests.

## Test Quality Rules

- Assert user-observable behaviour and public callbacks, not private implementation details.
- Prefer accessible queries by role, name, label, and visible text.
- A test must be capable of failing for the regression named in its title.
- Avoid snapshots as the sole assertion for interactive behaviour.
- Keep fixtures deterministic: fixed dates, timezones, random seeds, and identifiers.
- Keep tests independent; no test may depend on execution order or leaked global state.
- Cover bug fixes with a test that fails before the fix and passes after it.
- Avoid duplicating an interaction across Vitest, Storybook, and Playwright unless each layer protects a distinct contract.
- Review exclusions, skipped tests, retries, and broad mocks as reductions in confidence.

## Definition of Done

This plan is complete when:

- CI enforces at least 95% lines/statements and 90% branches/functions.
- Changed executable lines are fully covered and changed branches are nearly fully covered.
- All logic-bearing files meet the per-file floor or have a justified exception.
- Stateful components have behavioural assertions, not only passive stories.
- Hook, Storybook, build/type, Playwright, accessibility, visual, and mutation layers have documented ownership.
- The fast suite is deterministic and suitable for repeated agent execution.
- The published documentation and actual scripts agree.
- Coverage, mutation score, flake rate, and suite runtime are visible enough to prevent confidence from silently degrading.
