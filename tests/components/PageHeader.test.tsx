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
})
