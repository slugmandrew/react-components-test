import type { StorybookConfig } from "@storybook/react-vite"

/**
 * Storybook global configuration
 */
const config: StorybookConfig = {
  /** Define which stories will be picked up */
  stories: ["../src/storybook/*.mdx", "../lib/**/*.stories.@(js|jsx|mjs|ts|tsx)"],

  /** Configure addons, which provide additional functionality */
  addons: [
    "@storybook/addon-onboarding",
    "@storybook/addon-links",
    "@storybook/addon-essentials",
    "@chromatic-com/storybook",
    "@storybook/addon-interactions",
    {
      name: '@storybook/addon-storysource',
      options: {
        rule: {
          include: ['../lib', '../src']
        },
        loaderOptions: {
          injectStoryParameters: false,
        },
      }
    }
  ],

  /** Setup Vite as our framework */
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
}
export default config
