import { Loader } from "@mantine/core"
import { render, screen } from "@testing-library/react"
import { FormpipeMantineProvider } from "components/FormpipeMantineProvider/FormpipeMantineProvider"

describe("FormpipeMantineProvider", () => {
  it("defaults loaders to bars while allowing an explicit type", () => {
    const loaders = {
      ...Loader.defaultLoaders,
      bars: () => <span>Bars loader</span>,
      dots: () => <span>Dots loader</span>,
    }
    const { rerender } = render(
      <FormpipeMantineProvider>
        <Loader loaders={loaders} />
      </FormpipeMantineProvider>,
    )
    expect(screen.getByText("Bars loader")).toBeInTheDocument()

    rerender(
      <FormpipeMantineProvider>
        <Loader loaders={loaders} type="dots" />
      </FormpipeMantineProvider>,
    )
    expect(screen.getByText("Dots loader")).toBeInTheDocument()
    expect(screen.queryByText("Bars loader")).not.toBeInTheDocument()
  })

  it("provides default and explicit color schemes", () => {
    const { rerender } = render(
      <FormpipeMantineProvider>
        <span>Default theme</span>
      </FormpipeMantineProvider>,
    )
    expect(screen.getByText("Default theme")).toBeInTheDocument()

    rerender(
      <FormpipeMantineProvider defaultColorScheme="dark">
        <span>Dark theme</span>
      </FormpipeMantineProvider>,
    )
    expect(screen.getByText("Dark theme")).toBeInTheDocument()
  })
})
