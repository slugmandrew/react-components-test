# Agent Guide

This repository is the shared React component foundation for Formpipe products. Future changes should assume high downstream impact: a change here can affect multiple applications, Storybook coverage, sandbox routes, and exported testing helpers at the same time.

## What Lives Here

- `src/lib/components`: published UI components
- `src/lib/hooks`: published hooks
- `src/global`: shared exported types
- `src/lib/test-utils`: exported Playwright-oriented helper objects from the `@formpipe/react-components/testing` entrypoint
- `src/storybook`: Storybook-only helpers, mocks, and docs
- `src/pages`, `src/App.tsx`, `src/Router.tsx`, `src/routes.ts`: sandbox app used for local integration testing and Playwright
- `playwright`: fixtures, page models, and end-to-end specs against the sandbox app

## Entry Points That Matter

- [src/lib/main.ts](/home/drew/projects/react-components/src/lib/main.ts): public library exports
- [src/lib/testing.ts](/home/drew/projects/react-components/src/lib/testing.ts): public testing export surface
- [vite.config.ts](/home/drew/projects/react-components/vite.config.ts): library build config and multi-entry packaging
- [playwright.config.ts](/home/drew/projects/react-components/playwright.config.ts): Playwright config; starts `yarn start`
- [.storybook/test-runner.ts](/home/drew/projects/react-components/.storybook/test-runner.ts): Storybook snapshot behavior and known disabled cases

## Mental Model

There are two complementary testing layers:

- Storybook validates component states, stories, and snapshots close to the component source
- Playwright validates richer integration behavior through the sandbox app, often using exported page-object style helpers from `src/lib/test-utils`

That pairing is intentional. If you change a component interaction pattern, check whether the related test utility, showcase page, and Playwright spec should move too.

## How To Trace A Feature

For a component:

1. Start in `src/lib/components/<ComponentName>`
2. Check nearby `*.stories.tsx`
3. Check `__snapshots__` if Storybook snapshot output exists
4. Search `src/lib/test-utils` for a matching `*Obj` helper
5. Search `playwright/pagemodels` and `playwright/tests` for integration coverage
6. Search `src/pages/showcase` for the sandbox page used by Playwright
7. Confirm exports in `src/lib/main.ts` or `src/lib/testing.ts`

For a hook or utility:

1. Start in `src/lib/hooks` or `src/utils`
2. Search for consuming components and stories
3. Check if behavior is indirectly covered through Storybook interaction tests or Playwright flows

## Safe Change Checklist

- Keep the public export surface intentional; update entrypoints only when needed
- Prefer colocated stories for component behavior changes
- Preserve or update accessible selectors and interaction contracts used by test helpers
- If Playwright relies on a sandbox page, keep routes and showcase pages stable
- Refresh Storybook snapshots only when the visual/output change is intended
- Avoid changing shared provider behavior casually; `FormpipeMantineProvider` sits near the root of both consumer apps and the sandbox app

## Commands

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

## Notes For Agents

- `yarn start` runs the sandbox app on Vite's default local server, and Playwright expects it at `http://localhost:5173` unless `LOCALHOST_URL` is set
- Storybook snapshot tests require Storybook running on port `6006`
- The live Storybook is available at [components.lasernet.dev](https://components.lasernet.dev/) and is useful as a comparison point for debugging or behavior checks
- Snapshots are stored near components, usually in `src/lib/components/<Component>/__snapshots__`
- The repo uses Yarn 4
- The worktree may already contain valuable user changes; inspect before editing and avoid unrelated cleanup

## Documentation Map

- [README.md](/home/drew/projects/react-components/README.md): project overview and common commands
- [docs/testing-workflows.md](/home/drew/projects/react-components/docs/testing-workflows.md): testing model and change expectations
- [src/storybook/README.md](/home/drew/projects/react-components/src/storybook/README.md): Storybook-specific local notes
