import { createRef } from "react"
import { MantineProvider } from "@mantine/core"
import { fireEvent, screen } from "@testing-library/react"
import { BaseItem } from "components/BaseItem/BaseItem"
import { renderWithMantine } from "./renderWithMantine"

describe.each(["card", "item"] as const)("BaseItem in %s mode", (type) => {
  it("preserves button semantics for enabled and disabled primary actions", () => {
    const onClick = vi.fn()
    const { rerender } = renderWithMantine(
      <BaseItem type={type} onClick={onClick}>
        Open record
      </BaseItem>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Open record" }))
    expect(onClick).toHaveBeenCalledOnce()

    rerender(
      <MantineProvider env={"test"}>
        <BaseItem type={type} onClick={onClick} disabled>
          Disabled record
        </BaseItem>
      </MantineProvider>,
    )
    expect(screen.getByRole("button", { name: "Disabled record" })).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Disabled record" }))
    expect(onClick).toHaveBeenCalledOnce()

    rerender(
      <MantineProvider env={"test"}>
        <BaseItem type={type}>Display record</BaseItem>
      </MantineProvider>,
    )
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    expect(screen.getByText("Display record").tagName).toBe("SECTION")
  })

  it("forwards its ref to the current surface across clickable and disabled rerenders", () => {
    const ref = createRef<HTMLButtonElement>()
    const onClick = vi.fn()
    const { rerender, unmount } = renderWithMantine(
      <BaseItem type={type} ref={ref} onClick={onClick}>
        Record
      </BaseItem>,
    )
    expect(ref.current).toBe(screen.getByRole("button", { name: "Record" }))

    rerender(
      <MantineProvider env={"test"}>
        <BaseItem type={type} ref={ref}>
          Record
        </BaseItem>
      </MantineProvider>,
    )
    expect(ref.current).toBe(screen.getByText("Record"))
    expect(ref.current?.tagName).toBe("SECTION")

    rerender(
      <MantineProvider env={"test"}>
        <BaseItem type={type} ref={ref} onClick={onClick} disabled>
          Record
        </BaseItem>
      </MantineProvider>,
    )
    expect(ref.current).toBe(screen.getByText("Record"))
    expect(ref.current).toBe(screen.getByRole("button", { name: "Record" }))
    expect(ref.current).toBeDisabled()
    unmount()
    expect(ref.current).toBeNull()
  })

  it("updates mode and independent active, modified and disabled states", () => {
    const { rerender } = renderWithMantine(
      <BaseItem type={type} active modified disabled>
        Record
      </BaseItem>,
    )
    const item = screen.getByText("Record")
    expect(item).toHaveAttribute("data-type", type)
    expect(item).toHaveAttribute("data-active")
    expect(item).toHaveAttribute("data-modified")
    expect(item).toHaveAttribute("data-disabled")

    rerender(
      <MantineProvider env={"test"}>
        <BaseItem type={type === "card" ? "item" : "card"} active>
          Record
        </BaseItem>
      </MantineProvider>,
    )
    expect(item).toHaveAttribute("data-type", type === "card" ? "item" : "card")
    expect(item).toHaveAttribute("data-active")
    expect(item).not.toHaveAttribute("data-modified")
    expect(item).not.toHaveAttribute("data-disabled")
  })

  it("passes accessible labels and custom root classes to the surface", () => {
    renderWithMantine(
      <BaseItem type={type} onClick={vi.fn()} modified aria-label={"Open invoice"} aria-describedby={"details"} classes={{ root: "custom-item" }}>
        Record
        <span id={"details"}>Invoice details</span>
      </BaseItem>,
    )
    const item = screen.getByRole("button", { name: "Open invoice" })
    expect(item).toHaveAccessibleDescription("Invoice details Unsaved changes")
    expect(item).toHaveClass("custom-item")
    expect(item).toHaveClass("mantine-Card-root")
  })
})
