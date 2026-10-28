import { FC, useState } from "react"
import { fireEvent, screen } from "@testing-library/react"
import { PageHeader } from "components/PageHeader/PageHeader"
import { renderWithMantine } from "./renderWithMantine"

describe("PageHeader", () => {
  it("renders the desktop layout and invokes secondary actions", async () => {
    const secondaryAction = vi.fn()
    renderWithMantine(
      <PageHeader
        title="Customer details"
        highlight="Customer"
        description="Review the customer"
        leftSection={[<button key="edit">Edit</button>]}
        rightSection={[<button key="save">Save</button>]}
        secondaryActions={[
          { label: "Archive", icon: "file-plus", onClick: secondaryAction },
          { label: "Duplicate", icon: "copy", onClick: vi.fn() },
        ]}
      />,
    )

    expect(screen.getByText("Review the customer")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "More page actions" }))
    fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }))

    expect(secondaryAction).toHaveBeenCalledOnce()
  })

  it("replaces and restores the title section while preserving right-hand actions", () => {
    const saveAction = vi.fn()
    const Example: FC = () => {
      const [replaced, setReplaced] = useState(false)
      return (
        <>
          <button onClick={() => setReplaced(!replaced)}>Toggle row</button>
          <PageHeader
            title="Customer details"
            highlight="Customer"
            description="Review the customer"
            leftSection={[<button key="edit">Edit</button>]}
            rightSection={[
              <button key="save" onClick={saveAction}>
                Save
              </button>,
            ]}
            secondaryActions={[{ label: "Archive", icon: "file-plus", onClick: vi.fn() }]}
            titleSection={replaced ? <button>Contextual action</button> : undefined}
          />
        </>
      )
    }
    renderWithMantine(<Example />)
    const title = screen.getByRole("heading", { name: /Customer\s*details/ })
    const save = screen.getByRole("button", { name: "Save" })
    const more = screen.getByRole("button", { name: "More page actions" })
    const toggle = screen.getByRole("button", { name: "Toggle row" })
    toggle.focus()
    fireEvent.click(toggle)
    expect(screen.getByRole("button", { name: "Contextual action" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Save" })).toBe(save)
    expect(screen.getByRole("button", { name: "More page actions" })).toBe(more)
    fireEvent.click(save)
    expect(saveAction).toHaveBeenCalledOnce()
    expect(screen.getByRole("heading", { name: /Customer\s*details/ })).toBe(title)
    expect(screen.getByText("Review the customer")).toBeInTheDocument()
    expect(toggle).toHaveFocus()

    fireEvent.click(toggle)
    expect(screen.queryByRole("button", { name: "Contextual action" })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Save" })).toBe(save)
    expect(screen.getByRole("button", { name: "More page actions" })).toBe(more)
    expect(screen.getByRole("heading", { name: /Customer\s*details/ })).toBe(title)
    expect(toggle).toHaveFocus()
  })
})
