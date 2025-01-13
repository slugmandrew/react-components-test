import type { StorybookConfig } from "@storybook/react-vite"

/**
 * Storybook global configuration
 */
const config: StorybookConfig = {
  /** Define which stories will be picked up */
  stories: ["../src/storybook/*.mdx", "../src/lib/**/*.stories.@(js|jsx|mjs|ts|tsx)"],

  staticDirs: ["../src/public"],

  /** Configure addons, which provide additional functionality */
  addons: [
    "@storybook/addon-links",
    "@storybook/addon-essentials",
    "@storybook/addon-interactions",
    "storybook-dark-mode",
    {
      name: "@storybook/addon-storysource",
      options: {
        rule: {
          include: ["../src"],
        },
        loaderOptions: {
          injectStoryParameters: true,
        },
      },
    },
  ],

  /** Setup Vite as our framework */
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {
    defaultName: "Documentation",
  },
  logLevel: 'none',
}
export default config
