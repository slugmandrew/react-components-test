# Formpipe React Components

Shared React component library for Formpipe products. This repository contains:

- The published component library and shared hooks in `src/lib`
- Exported Playwright-oriented test utilities in `src/lib/test-utils`
- A local sandbox app in `src/` for scenarios that need real routing or richer integration flows
- Storybook coverage for the component surface
- Playwright coverage aimed at the sandbox app and the exported test utilities

## Start Here

- Read [AGENTS.md](/home/drew/projects/react-components/AGENTS.md) for repo-specific guidance for AI agents and maintainers
- Read [docs/testing-workflows.md](/home/drew/projects/react-components/docs/testing-workflows.md) for the testing model and change checklist
- Compare against the live Storybook at [components.lasernet.dev](https://components.lasernet.dev/) when local behavior looks suspicious

## Repository Layout

`src/lib`
: Published library code. Components live under `src/lib/components`, hooks under `src/lib/hooks`, and package entrypoints in `src/lib/main.ts` and `src/lib/testing.ts`.

`src/storybook`
: Storybook docs, shared mocks, and story helpers.

`src/pages`, `src/App.tsx`, `src/Router.tsx`
: The sandbox app used by `yarn start`. This is the main target for Playwright end-to-end coverage.

`playwright`
: Fixtures, page models, and tests for the sandbox app.

`.storybook`
: Storybook runtime and snapshot test-runner configuration.

## Package Surface

The package publishes two primary entrypoints:

- `@formpipe/react-components`
- `@formpipe/react-components/testing`

The main entrypoint is defined in [src/lib/main.ts](/home/drew/projects/react-components/src/lib/main.ts). Test utilities are exported from [src/lib/testing.ts](/home/drew/projects/react-components/src/lib/testing.ts).

## Common Commands

```bash
yarn start
yarn build
yarn test
yarn storybook
yarn test-storybook
yarn test-storybook:update
yarn playwright-test
yarn playwright-test-ui
```

## Development Workflow

For most component changes:

1. Update the component or hook under `src/lib`
2. Update exports if the public surface changed
3. Update or add Storybook stories near the component
4. Update or add test utilities in `src/lib/test-utils` when the interaction surface changes
5. Update the sandbox app route or showcase page when Playwright needs a stable integration target
6. Run the relevant test commands and refresh snapshots when intended

This repo deliberately keeps components and their testing helpers close together so both evolve in sync.

## Consumer Usage

Consumers typically install the package and wrap their app in `FormpipeMantineProvider`:

```tsx
import { Button, FormpipeMantineProvider } from "@formpipe/react-components";
import "@formpipe/react-components/style.css";

export function App() {
  return (
    <FormpipeMantineProvider>
      <Button>Example</Button>
    </FormpipeMantineProvider>
  );
}
```

## Dependencies

Consumers must provide the package peer dependencies. Check `peerDependencies` in [package.json](/home/drew/projects/react-components/package.json) for the current source of truth.
