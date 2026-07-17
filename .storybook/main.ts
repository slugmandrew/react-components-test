import type { StorybookConfig } from "@storybook/react-vite"

/**
 * Storybook global configuration
 */
const config: StorybookConfig = {
  /** Define which stories will be picked up */
  stories: ["../src/storybook/*.mdx", "../src/lib/**/*.stories.@(js|jsx|mjs|ts|tsx)"],

  staticDirs: ["../src/public"],

  /**
   * Configure addons, which provide additional functionality.
   * Storybook 9+ consolidated links/essentials (controls, actions, viewport,
   * backgrounds, toolbars, measure, outline, docs) and interactions into core,
   * so they no longer need to be listed here. addon-storysource was removed in
   * v10 — its source view is provided by the built-in Code Panel.
   */
  addons: ["@storybook/addon-docs", "@vueless/storybook-dark-mode", "@storybook/addon-vitest"],

  /** Setup Vite as our framework */
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {
    defaultName: "Documentation",
  },
  logLevel: "none",
}
export default config
