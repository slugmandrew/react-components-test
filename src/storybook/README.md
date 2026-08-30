# Storybook developer instructions

To run the Storybook development server:

1. Run `yarn storybook` 
2. Storybook should start on port 6006

## Browser tests

Run `yarn test:storybook` to render all stories and execute their `play` functions in managed headless Chromium. A separately running Storybook server is not required. `yarn test-storybook` is retained as a compatibility alias.

Run `yarn test:coverage:storybook` for the isolated Storybook contribution to component coverage. Its report is written to `coverage-storybook`.

## Snapshots

Legacy snapshot files may exist under component `__snapshots__` directories, but the repository currently has no snapshot generation, comparison, or update command. Do not update those files until an active visual-regression workflow is introduced and documented.
