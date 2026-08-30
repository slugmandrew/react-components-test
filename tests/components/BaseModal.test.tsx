import { fireEvent, screen } from "@testing-library/react"
import { BaseModal } from "components/BaseModal/BaseModal"
import { Button } from "components/Button/Button"
import { renderWithMantine } from "./renderWithMantine"

describe("BaseModal", () => {
  it("closes from its default footer", () => {
    const onClose = vi.fn()
    renderWithMantine(
      <BaseModal title="Details" opened onClose={onClose}>
        Modal content
      </BaseModal>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it("renders a custom footer", () => {
    const save = vi.fn()
    renderWithMantine(
      <BaseModal title="Edit" opened onClose={vi.fn()} size="lg" footer={[<Button onClick={save}>Save</Button>]}>
        Editor
      </BaseModal>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(save).toHaveBeenCalledOnce()
  })
})
