# Testing Workflows

This repository uses multiple feedback loops because the published component code and the exported testing helpers are both first-class products.

The staged work to raise coverage and regression confidence is tracked in [Test Coverage and Confidence Plan](./test-coverage-plan.md).

## Testing Layers

### Vitest

Run `yarn test` for the unit-style test suite configured through `vitest.config.ts`.

### Storybook

Run `yarn storybook` to browse component coverage locally on port `6006`.

The hosted Storybook is available at [components.lasernet.dev](https://components.lasernet.dev/) and is a useful comparison target when debugging differences between local changes and the current shared reference.

Storybook serves three purposes here:

- Component documentation
- Fast isolated development
- Snapshot and interaction validation through the Storybook test runner

Run `yarn test-storybook` while Storybook is running. If a visual or rendered markup change is intentional, refresh snapshots with `yarn test-storybook:update`.

Snapshot output is generally stored alongside the component under `src/lib/components/<Component>/__snapshots__`.

Known disabled snapshot cases live in [.storybook/test-runner.ts](/home/drew/projects/react-components/.storybook/test-runner.ts).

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
- Storybook snapshots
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
3. Review snapshots for intended changes
4. Check whether any `*Obj` helper or page model assumes old markup or behavior
5. Run the narrowest relevant tests, then broader coverage if the surface is shared widely

### Changing Test Utilities

1. Update the exported helper in `src/lib/test-utils`
2. Check `src/lib/testing.ts`
3. Update sandbox coverage or Playwright specs to validate the new helper contract
4. Watch for selector drift between the helper and the underlying component
