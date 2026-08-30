import { MantineProvider } from "@mantine/core"
import { screen } from "@testing-library/react"
import { InfoModal } from "components/InfoModal/InfoModal"
import { renderWithMantine } from "./renderWithMantine"

describe("InfoModal", () => {
  it("chooses between message and child content", () => {
    const { rerender } = renderWithMantine(
      <InfoModal title="Notice" opened message="Saved successfully" onClose={vi.fn()}>
        Ignored child
      </InfoModal>,
    )
    expect(screen.getByText("Saved successfully")).toBeInTheDocument()
    expect(screen.queryByText("Ignored child")).not.toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <InfoModal title="Notice" opened onClose={vi.fn()}>
          Detailed child
        </InfoModal>
      </MantineProvider>,
    )
    expect(screen.getByText("Detailed child")).toBeInTheDocument()
  })
})
