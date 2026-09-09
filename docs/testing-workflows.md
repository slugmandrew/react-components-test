# Testing Workflows

This repository uses multiple feedback loops because the published component code and the exported testing helpers are both first-class products.

The staged work to raise coverage and regression confidence is tracked in [Test Coverage and Confidence Plan](./test-coverage-plan.md).

## Testing Layers

### Direct component tests

Run `yarn test:components` for the fast jsdom component tests under `tests/components`.

These tests are the primary regression layer for component logic: callback payloads, controlled and uncontrolled state, rerenders, disabled behaviour, and branch-heavy edge cases.

Run `yarn test:unit` when component and hook changes should be checked together. These deterministic tests do not use the Storybook browser project's retry policy.

### Storybook

Run `yarn storybook` to browse component coverage locally on port `6006`.

The hosted Storybook is available at [components.lasernet.dev](https://components.lasernet.dev/) and is a useful comparison target when debugging differences between local changes and the current shared reference.

Storybook serves three purposes here:

- Component documentation
- Fast isolated development
- Browser rendering and interaction validation through the Storybook Vitest project

Run `yarn test:storybook` for the Storybook browser project. It starts and manages headless Chromium itself; a separately running Storybook server is not required. `yarn test-storybook` remains as a compatibility alias.

Legacy snapshot files may still exist beside components, but there is currently no snapshot generation, comparison, or update command. Treat them as historical artifacts until an active visual-regression workflow is chosen.

### Coverage reports

CI publishes two named streams, each running once:

- `yarn test:coverage:unit` runs all direct component and hook tests, writes `coverage-unit`, and is the headline coverage report and backlog input.
- `yarn test:coverage:storybook` runs stories in Chromium and writes `coverage-storybook`. Its coverage is diagnostic; its tests must still pass.
- `yarn test:coverage:publish` runs both independently and exits unsuccessfully if either fails, while retaining both reports.
- `yarn test:coverage:components` remains a component-only local diagnostic in `coverage-components`.
- `yarn test:coverage` remains an optional combined diagnostic in `coverage`; CI does not use it.

The two published streams use the same explicit scope: executable `src/lib` source, plus
`src/utils/strings.ts` and `src/utils/nodes.tsx` imported by library components. Stories and
Playwright testing helpers are excluded. AppSwitcher is measured, including any untested logic.
Sandbox-only `src/utils/files.ts` is outside this scope. Browser/jsdom transforms may produce
different instrumented totals, so do not subtract or average the percentages.

`build/coverage-streams.json` defines `direct-v1` and `storybook-v1`, both with scope
`react-components-library-v1`. The runner records success only after a zero exit code, removes
stale reports before running, and prepares `.coverage-results/streams.json` with absolute report
paths. Missing/interrupted/failed suite statuses become failed streams with null published metrics.
CI generates a backlog only after a successful direct run. Coverage publishing remains best-effort;
test failures remain blocking. Existing coverage thresholds are unchanged by this reporting migration.

The live Hub must support named streams before adoption. The ready-to-activate project descriptor
is `keep-server/build/coverage-hub/components-streams.json` in the orchestration workspace.
After deploying compatible Hub code and verifying a named producer build, replace only the
Components entry in `projects.json` with that descriptor. Keep/Manage entries remain unchanged.
Old frontend history is retained, not relabelled as direct coverage.

Give each behavioural contract one primary home: direct tests for state, callback payloads,
rerenders and edge cases; Storybook plays for browser-specific behaviour; sandbox Playwright for
composition and exported testing helpers. Documentation stories need not duplicate direct assertions.
A sound browser test does not require a jsdom duplicate merely to raise the direct percentage.

### Sandbox App

Run `yarn start` to launch the Vite-powered sandbox app. This app exists for scenarios that do not fit neatly inside a single story, especially flows involving:

- Routing
- Drawers and modal orchestration
- App-shell layout behavior
- Stable Playwright integration targets

The main shell lives in [src/App.tsx](/home/drew/projects/react-components/src/App.tsx), with routes declared in [src/Router.tsx](/home/drew/projects/react-components/src/Router.tsx) and [src/routes.ts](/home/drew/projects/react-components/src/routes.ts).

### Playwright

Run `yarn playwright-test` for headless execution or `yarn playwright-test-ui` for interactive debugging.

Playwright uses:

- `playwright/tests` for specs
- `playwright/pagemodels` for local page objects used by the test suite
- `playwright/fixtures` for custom fixtures
- `src/lib/test-utils` for exported page-object style helpers that consumer projects can also use

The Playwright config starts `yarn start` automatically unless a compatible server is already running.

## Expected Change Pattern

When updating a component with meaningful UI or interaction changes, expect to touch several of the following:

- Component implementation in `src/lib/components`
- Public exports in `src/lib/main.ts`
- Stories beside the component
- Representative visual fixtures, when an active visual workflow exists
- Exported test utility in `src/lib/test-utils`
- Sandbox showcase page in `src/pages/showcase`
- Playwright page model and spec

Not every change requires every layer, but agents should check them deliberately instead of assuming one test surface is enough.

## Practical Checklists

### Adding A New Component

1. Add the component under `src/lib/components/<ComponentName>`
2. Export it from `src/lib/main.ts`
3. Add Storybook stories
4. Add a sandbox page only if richer integration coverage is useful
5. Add or update test helpers if the component has reusable interaction patterns
6. Run Storybook tests and any relevant Playwright coverage

### Changing An Existing Component

1. Update the component
2. Review stories for changed states, args, and interactions
3. Review representative visual states; legacy snapshots are inactive
4. Check whether any `*Obj` helper or page model assumes old markup or behavior
5. Run the narrowest relevant tests, then broader coverage if the surface is shared widely

### Changing Test Utilities

1. Update the exported helper in `src/lib/test-utils`
2. Check `src/lib/testing.ts`
3. Update sandbox coverage or Playwright specs to validate the new helper contract
4. Watch for selector drift between the helper and the underlying component
