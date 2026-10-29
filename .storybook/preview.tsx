import type { Preview } from "@storybook/react-vite"
import { useMantineColorScheme } from "@mantine/core"
import { DARK_MODE_EVENT_NAME, useDarkMode } from "@vueless/storybook-dark-mode"
import { FC, useEffect, useState } from "react"
import { themes } from "storybook/theming"
// Not sure why this doesn't respect the baseUrl in tsconfig.json
import { FormpipeMantineProvider } from "../src/lib/components/FormpipeMantineProvider/FormpipeMantineProvider"
import { addons } from "storybook/preview-api"
import { DocsContainer, DocsContainerProps } from "@storybook/addon-docs/blocks"
import { INITIAL_VIEWPORTS } from "storybook/viewport"
import "./docs.css"

/**
 * Storybook rendering configuration file.
 *
 * Can be used to change the way stories are ordered, or provide context and additional data.
 */

/**
 * Bridges the storybook-dark-mode toggle to Mantine's color scheme. Reading the
 * toggle and calling setColorScheme sets `data-mantine-color-scheme` on <html>,
 * which Mantine 9's stylesheet keys off, so every component themes correctly.
 * Only affects the story canvas, not docs / .mdx files.
 */
const DarkModeSwitcher: FC = () => {
  const { setColorScheme } = useMantineColorScheme()
  const darkMode = useDarkMode()
  useEffect(() => {
    setColorScheme(darkMode ? "dark" : "light")
  }, [darkMode])
  return null
}

const channel = addons.getChannel()

const preview: Preview = {
  parameters: {
    options: {
      storySort: {
        method: "alphabetical",
        order: ["React Component Library", "Formpipe", "Mantine", "Examples"],
      },
    },
    controls: {
      matchers: {
        date: /Date$/i,
      },
    },
    viewport: {
      viewports: {
        iphonex: INITIAL_VIEWPORTS.iphonex,
        iphonexr: INITIAL_VIEWPORTS.iphonexr,
        pixel: INITIAL_VIEWPORTS.pixel,
        pixelxl: INITIAL_VIEWPORTS.pixelxl,
        ipad: INITIAL_VIEWPORTS.ipad,
        ipad10p: INITIAL_VIEWPORTS.ipad10p,
        ipad11p: INITIAL_VIEWPORTS.ipad11p,
        ipad12p: INITIAL_VIEWPORTS.ipad12p,
        smallLaptop: {
          name: "Small Laptop",
          styles: {
            width: "1366px",
            height: "768px",
          },
        },
        mediumLaptop: {
          name: "Medium Laptop",
          styles: {
            width: "1600px",
            height: "900px",
          },
        },
        largeLaptop: {
          name: "Large Laptop",
          styles: {
            width: "1920px",
            height: "1080px",
          },
        },
      },
    },
    backgrounds: {
      options: {
        light: { name: "Light Mode", value: "#f8f9fa" },
        dark: { name: "Dark Mode", value: "#1f1f1f" },
        mauve: { name: "Mauve", value: "#f0edf5" },
        white: { name: "White", value: "#fff" },
        black: { name: "Black", value: "#000" },
      },
    },
    // Themes the Storybook manager UI (sidebar + header) in sync with the toggle.
    darkMode: {
      // Override the default dark theme
      dark: { ...themes.dark, appBg: "#03324a" }, // 'Dark Blue'
      // Override the default light theme (themes.light, not themes.normal — the
      // latter no longer carries light text colors in Storybook 10's theming)
      light: { ...themes.light, appBg: "#faf5eb" }, // 'Warm Off White'
      stylePreview: true, // Ensures docs.css gets applied when toggling
    },
    docs: {
      // Enable dark mode on the documentation page
      container: (props: DocsContainerProps) => {
        const [isDark, setDark] = useState(false)
        useEffect(() => {
          channel.on(DARK_MODE_EVENT_NAME, setDark)
          return () => channel.removeListener(DARK_MODE_EVENT_NAME, setDark)
        }, [channel, setDark])
        return <DocsContainer {...props} theme={isDark ? themes.dark : themes.light} />
      },
      // Enable docs table of contents
      toc: {
        enable: true,
        title: "Contents",
        headingSelector: "h2, h3, h4, h5, h6",
      },
    },
  },
  /**
   * Wrap all stories in the Formpipe Mantine theme provider and bridge the dark-mode toggle to Mantine.
   */
  decorators: [
    (Story) => (
      <FormpipeMantineProvider>
        <DarkModeSwitcher />
        <Story />
      </FormpipeMantineProvider>
    ),
  ],
  /**
   * Enable auto-generated documentation
   */
  tags: ["autodocs"],
}

export default preview
