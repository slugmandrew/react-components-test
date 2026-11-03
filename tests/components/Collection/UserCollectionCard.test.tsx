import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { render } from "./render"
import { describe, expect, test, vi } from "vitest"
import { UserCollectionCard } from "../../../src/lib/components/Collection/UserCollectionCard"

describe("UserCollectionCard", () => {
  test.each(["grid", "list"] as const)("preserves primary activation in %s view", async (view) => {
    const open = vi.fn()
    render(<UserCollectionCard view={view} username="alex" fullName="Alex Smith" isAdmin={false} onClick={open} />)
    const card = screen.getByTestId("UserCard-alex")
    expect(within(card).getByText("Alex Smith")).toBeTruthy()
    await userEvent.click(within(card).getByText("alex"))
    expect(open).toHaveBeenCalledTimes(1)
  })

  test("shows administrator and group metadata in a list row", () => {
    render(<UserCollectionCard view="list" username="alex" fullName="Alex Smith" isAdmin groups={["Finance", "Operations"]} />)
    expect(screen.getByText("Administrator")).toBeTruthy()
    expect(screen.getByText("Finance, Operations")).toBeTruthy()
    expect(screen.getByTitle("Finance, Operations")).toBeTruthy()
  })

  test.each([undefined, []])("shows standard-user metadata when groups are %s", (groups) => {
    render(<UserCollectionCard view="list" username="alex" isAdmin={false} groups={groups} />)
    expect(screen.getByText("Standard user")).toBeTruthy()
    expect(screen.getByText("No groups")).toBeTruthy()
  })

  test("keeps list-row secondary actions separate from opening the user", async () => {
    const open = vi.fn()
    const edit = vi.fn()
    render(
      <UserCollectionCard
        view="list"
        username="alex"
        isAdmin={false}
        onClick={open}
        secondaryActions={[{ label: "Edit", icon: "pen-to-square", onClick: edit }]}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Edit" }))
    expect(edit).toHaveBeenCalledTimes(1)
    expect(open).not.toHaveBeenCalled()
  })
})
