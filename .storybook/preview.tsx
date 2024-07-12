import type { Preview } from "@storybook/react"
import { useMantineColorScheme } from "@mantine/core"
import { useDarkMode } from "storybook-dark-mode"
import { FC, useEffect } from "react"
import { themes } from "@storybook/theming"
import { FormpipeMantineProvider } from "../src/global/FormpipeThemeProvider"

/**
 * Storybook rendering configuration file.
 *
 * Can be used to change the way stories are ordered, or provide context and additional data.
 */

/**
 * Switches the color scheme of the Mantine theme based on the dark mode state.
 * Only used in Storybook, and does not affect docs / .mdx files.
 */
const DarkModeSwitcher: FC = () => {
  // Get the setColorScheme function from the Mantine color scheme hook
  const { setColorScheme } = useMantineColorScheme()
  // Read the dark mode state from the Storybook dark mode addon
  const darkMode = useDarkMode()
  // Set the color scheme based on the dark mode state
  useEffect(() => {
    setColorScheme(darkMode ? "dark" : "light")
  }, [darkMode])
  // Return nothing as this component is only used for side effects
  return null
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    darkMode: {
      // Override the default dark theme
      dark: { ...themes.dark, appBg: "#341d50" },
      // Override the default light theme
      light: { ...themes.normal, appBg: "#f4ecf7" },
    },
    /** Enable docs table of contents */
    docs: {
      toc: {
        enable: true,
        title: "Contents",
      },
      theme: themes.light, // how to call useDarkMode here?
    },
  },
  /**
   *  Wrap all stories with the Formpipe mantine theme provider and a dark mode switcher.
   */
  decorators: [
    (Story) => {
      return (
        <FormpipeMantineProvider>
          <DarkModeSwitcher />
          <Story />
        </FormpipeMantineProvider>
      )
    },
  ],
  /**
   * Enable auto-generated documentation
   */
  tags: ["autodocs"],
}

export default preview
