# Formpipe Component Library

## About

This is a component library for Formpipe products. It is built using React and Typescript and is published to Azure Devops as an NPM package.

## Dependencies

Any project that consumes this library will need libraries like `react` and `react-dom` installed.

These are peer dependencies and are not included in the package:

* react
* react-dom
* styled-components
* @tippyjs/react

## Workflow

TODO

## How to use

We provide a customised `MantineProvider` in the form of `FormpipeMantineProvider` for you to import and place at the root of your project.

Simply use it as you would use a regular `MantineProvider`, by placing it near the root of your application's component tree:

```tsx
// App.tsx
const App = () => (
  <FormpipeMantineProvider>
    <div>
      <FpButton size="lg" variant="filled">
        Let's do documents!
      </FpButton>
    </div>
  </FormpipeMantineProvider>
)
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
