import { MantineProvider } from "@mantine/core"
import { screen } from "@testing-library/react"
import { MessageBox } from "components/MessageBox/MessageBox"
import { renderWithMantine } from "./renderWithMantine"

describe("MessageBox", () => {
  it("renders default and customised messages", () => {
    const { rerender } = renderWithMantine(<MessageBox>Default guidance</MessageBox>)
    expect(screen.getByRole("alert")).toHaveTextContent("Default guidance")

    rerender(
      <MantineProvider env="test">
        <MessageBox title="Warning" icon="triangle-exclamation" variant="outline">
          Check this value
        </MessageBox>
      </MantineProvider>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Warning")
    expect(screen.getByRole("alert")).toHaveTextContent("Check this value")
  })
})
