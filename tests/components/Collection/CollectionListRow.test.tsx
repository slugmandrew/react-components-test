import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { render } from "./render"
import { afterEach, describe, expect, test, vi } from "vitest"
import { CollectionListRow } from "../../../src/lib/components/Collection/CollectionListRow"
import { UserCollectionRow } from "../../../src/lib/components/Collection/UserCollectionRow"

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe("CollectionListRow actions", () => {
  test("keeps desktop actions separate from the primary button", async () => {
    const user = userEvent.setup()
    const open = vi.fn()
    const edit = vi.fn()
    const remove = vi.fn()
    render(
      <CollectionListRow
        text={"Invoice"}
        secondaryText={"invoice"}
        icon={"file"}
        onClick={open}
        secondaryActions={[
          { label: "Edit", icon: "pen-to-square", onClick: edit },
          { label: "Delete", icon: "trash-can", onClick: remove },
        ]}
      />,
    )

    const primary = screen.getByRole("button", { name: "Invoice" })
    const actions = screen.getByRole("group", { name: "Card actions" })
    expect(primary.contains(actions)).toBe(false)
    expect(within(primary).queryByRole("button")).toBeNull()
    expect(screen.queryByRole("button", { name: "Secondary Actions" })).toBeNull()

    await user.click(within(actions).getByRole("button", { name: "Edit" }))
    await user.click(within(actions).getByRole("button", { name: "Delete" }))
    expect(edit).toHaveBeenCalledTimes(1)
    expect(remove).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
    await user.click(primary)
    expect(open).toHaveBeenCalledTimes(1)
  })

  test("supports keyboard activation of the row and each action independently", async () => {
    const user = userEvent.setup()
    const open = vi.fn()
    const edit = vi.fn()
    render(<CollectionListRow text={"Invoice"} onClick={open} secondaryActions={[{ label: "Edit", icon: "pen-to-square", onClick: edit }]} />)
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Invoice" }))
    await user.keyboard("{Enter}")
    expect(open).toHaveBeenCalledTimes(1)
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit" }))
    await user.keyboard(" ")
    expect(edit).toHaveBeenCalledTimes(1)
    expect(open).toHaveBeenCalledTimes(1)
  })

  test("keeps mobile menu actions separate from opening the row", async () => {
    const mediaQuery = window.matchMedia("(max-width: 48em)")
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        ...mediaQuery,
        media: query,
        matches: query.includes("max-width"),
      })),
    )
    const user = userEvent.setup()
    const open = vi.fn()
    const edit = vi.fn()
    render(<CollectionListRow text={"Invoice"} onClick={open} secondaryActions={[{ label: "Edit", icon: "pen-to-square", onClick: edit }]} />)
    const menu = await screen.findByRole("button", { name: "Secondary Actions" })
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull()
    await user.click(menu)
    await user.click(await screen.findByRole("menuitem", { name: "Edit" }))
    expect(edit).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
  })

  test("allows administrative actions when there is no primary action", async () => {
    const user = userEvent.setup()
    const edit = vi.fn()
    render(
      <CollectionListRow
        text={"Restricted upload"}
        icon={"ban"}
        tooltip={"You do not have access to run this upload"}
        secondaryActions={[{ label: "Edit", icon: "pen-to-square", onClick: edit }]}
      />,
    )
    expect(screen.queryByRole("button", { name: "Restricted upload" })).toBeNull()
    await user.click(screen.getByRole("button", { name: "Edit" }))
    expect(edit).toHaveBeenCalledTimes(1)
  })

  test("prevents primary and secondary actions on a disabled row", async () => {
    const user = userEvent.setup()
    const open = vi.fn()
    const edit = vi.fn()
    render(<CollectionListRow text={"Invoice"} disabled onClick={open} secondaryActions={[{ label: "Edit", icon: "pen-to-square", onClick: edit }]} />)
    expect(screen.queryByRole("button")).toBeNull()
    expect(screen.getByTestId("CollectionRow-Invoice")).toHaveAttribute("aria-disabled", "true")
    await user.click(screen.getByText("Invoice"))
    expect(open).not.toHaveBeenCalled()
    expect(edit).not.toHaveBeenCalled()
  })

  test("hides featured secondary actions while retaining primary activation and state markers", async () => {
    const user = userEvent.setup()
    const open = vi.fn()
    const edit = vi.fn()
    render(
      <CollectionListRow
        text={"Invoice"}
        active
        modified
        featured
        onClick={open}
        secondaryActions={[{ label: "Edit", icon: "pen-to-square", onClick: edit }]}
      />,
    )
    const row = screen.getByTestId("CollectionRow-Invoice")
    expect(row).toHaveAttribute("data-active")
    expect(row).toHaveAttribute("data-modified")
    expect(row).toHaveAttribute("data-featured")
    expect(screen.queryByRole("group", { name: "Card actions" })).toBeNull()
    await user.click(screen.getByRole("button", { name: "Invoice" }))
    expect(open).toHaveBeenCalledOnce()
    expect(edit).not.toHaveBeenCalled()
  })

  test("keeps display-only content, custom leading content and full text accessible", () => {
    render(
      <CollectionListRow
        text={"A long descriptive label"}
        secondaryText={"A long supporting description"}
        leading={<span>Custom leading</span>}
        icon={"file"}
        metadata={<span>Extra metadata</span>}
        data-testid={"custom-row"}
      />,
    )
    expect(screen.getByRole("region", { name: "A long descriptive label" })).toBe(screen.getByTestId("custom-row"))
    expect(screen.getByTitle("A long descriptive label")).toBeVisible()
    expect(screen.getByTitle("A long supporting description")).toBeVisible()
    expect(screen.getByText("Custom leading")).toBeVisible()
    expect(screen.getByText("Extra metadata")).toBeVisible()
    expect(screen.queryByTestId("icon-file")).toBeNull()
    expect(screen.queryByRole("button")).toBeNull()
  })

  test("retains user metadata and actions in list mode", async () => {
    const user = userEvent.setup()
    const open = vi.fn()
    const clone = vi.fn()
    render(
      <UserCollectionRow
        username={"alice"}
        fullName={"Alice Smith"}
        isAdmin
        groups={["Finance", "Operations"]}
        onClick={open}
        secondaryActions={[{ label: "Clone", icon: "copy", onClick: clone }]}
      />,
    )
    expect(screen.getByText("Alice Smith")).toBeTruthy()
    expect(screen.getByText("Administrator")).toBeTruthy()
    expect(screen.getByText("Finance, Operations")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "Clone" }))
    expect(clone).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
  })
})
