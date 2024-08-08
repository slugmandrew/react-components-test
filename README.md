# Formpipe Component Library

## About

This is a component library for Formpipe products. It is built using React and Typescript and is published to Azure Devops as an NPM package.

## Build Status

Build: [![Build Status](https://dev.azure.com/FPipe/PRIVATE%20-%20PM%20-%20FUI/_apis/build/status%2Freact-components-build?branchName=master)](https://dev.azure.com/FPipe/PRIVATE%20-%20PM%20-%20FUI/_build/latest?definitionId=1648&branchName=master) Storybook: [![Build Status](https://dev.azure.com/FPipe/PRIVATE%20-%20PM%20-%20FUI/_apis/build/status%2Freact-components-test-storybook?branchName=master)](https://dev.azure.com/FPipe/PRIVATE%20-%20PM%20-%20FUI/_build/latest?definitionId=1840&branchName=master)

## Dependencies

Any project that consumes this library will need libraries like `react` and `react-dom` installed.

These are peer dependencies and are not included in the package, so need to be installed in the consuming project:

* `react`
* `react-dom`
* `@mantine/core`
* `@mantine/form`
* `@mantine/hooks`

See peerDependencies in `package.json` for the current list and version numbers.

## Workflow

TODO

## How to use

We provide a customised `MantineProvider` in the form of `FormpipeMantineProvider` for you to import and place at the root of your project.

Simply use it as you would use a regular `MantineProvider`, by placing it near the root of your application's component tree and also include the `styles.css`:

```tsx
// App.tsx

// import things as you usually would from a library
import { FormpipeMantineProvider, Button } from "@formpipe/react-components";
// adds the CSS for Mantine, icons and fonts
import "@formpipe/react-components/style.css";

const App = () => (
  <FormpipeMantineProvider>
    <Button size="lg" variant="filled">
      Let's do documents!
    </Button>
  </FormpipeMantineProvider>
);
```

## Scripts

`start` - starts the development server, as you would with a normal React project. In this mode you can develop new components and see them in action.

`build` - builds the library into the `dist` folder. This is the folder that will be published to Azure Devops.

`storybook` - starts the storybook server. This is a great way to see all the components in action and also for development. If it's hard to write storybook
stories for, it's probably hard to consume generally!

`test-storybook` - runs the storybook tests. This is a good way to ensure that the stories are working as expected.

`test-storybook:watch` - runs the storybook tests in watch mode. This is useful for development and to update snapshots. Storybook must be running for this to
work.

`playwright-install` - Installs and updates the playwright browsers (needed for storybook testing locally)
