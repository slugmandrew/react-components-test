import type { Preview } from "@storybook/react"
import { FormpipeMantineProvider } from "../lib/global/FormpipeThemeProvider"

/**
 * Storybook rendering configuration file.
 *
 * Can be used to change the way stories are ordered, or provide context and additional data.
 */

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  /**
   *  Wrap all stories with the Formpipe mantine theme provider
   */
  decorators: [
    (Story) => (
      <FormpipeMantineProvider>
        <Story />
      </FormpipeMantineProvider>
    ),
  ],
}

export default preview
