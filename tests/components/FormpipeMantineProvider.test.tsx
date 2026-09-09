import { render, screen } from "@testing-library/react"
import { FormpipeMantineProvider } from "components/FormpipeMantineProvider/FormpipeMantineProvider"

describe("FormpipeMantineProvider", () => {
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
