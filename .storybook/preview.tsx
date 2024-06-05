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
    /** Enable docs table of contents */
    docs: {
      toc: true,
    }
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
  /**
   * Enable auto-generated documentation
   */
  tags: ['autodocs'],
}

export default preview
