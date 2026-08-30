import { MantineProvider } from "@mantine/core"
import { render } from "@testing-library/react"
import { ReactNode } from "react"

export const renderWithMantine = (ui: ReactNode, providerProps: { defaultColorScheme?: "light" | "dark" } = {}) =>
  render(
    <MantineProvider env="test" {...providerProps}>
      {ui}
    </MantineProvider>,
  )
