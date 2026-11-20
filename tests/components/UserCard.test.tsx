import { fireEvent, screen, within } from "@testing-library/react"
import { UserCard } from "components/UserCard/UserCard"
import { renderWithMantine } from "./renderWithMantine"
import { registerIcons } from "../../src/global/icons"

beforeAll(() => registerIcons())

// jsdom has no layout; actual overflow and resizing are covered by Storybook.
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

describe("UserCard", () => {
  it("renders group labels and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(
      <>
        <UserCard username="ada" fullName="Ada Lovelace" isAdmin groups={["Authors", "Analysts"]} avatarUrl="avatar.png" onClick={onClick} />
        <UserCard username="grace" groups={["Engineering", "Support", "Admin", "Reviewers"]} />
      </>,
    )

    fireEvent.click(screen.getByTestId("UserCard-ada"))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("Authors")).toBeInTheDocument()
    expect(screen.getByText("Reviewers")).toBeInTheDocument()
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument()
  })
})

describe("UserCard status icon", () => {
  it.each([undefined, false])("shows user and admin icons when active (isDeactivated: %s)", (isDeactivated) => {
    renderWithMantine(
      <>
        <UserCard username="user" isDeactivated={isDeactivated} />
        <UserCard username="admin" isAdmin isDeactivated={isDeactivated} />
      </>,
    )

    expect(within(screen.getByTestId("UserCard-user")).getByTestId("icon-user")).toBeInTheDocument()
    expect(within(screen.getByTestId("UserCard-admin")).getByTestId("icon-crown")).toBeInTheDocument()
  })

  it.each([false, true])("marks deactivated users and keeps primary and secondary actions available (isAdmin: %s)", (isAdmin) => {
    const onClick = vi.fn()
    const onReset = vi.fn()
    renderWithMantine(
      <UserCard
        username="disabled.user"
        isAdmin={isAdmin}
        isDeactivated
        onClick={onClick}
        secondaryActions={[{ icon: "lock-keyhole", label: "Reset password", onClick: onReset }]}
      />,
    )

    const card = screen.getByRole("button", { name: "disabled.user" })
    expect(within(card).getByRole("img", { name: "User is deactivated" })).toHaveAttribute("data-icon", "ban")
    expect(within(card).queryByTestId("icon-user")).not.toBeInTheDocument()
    expect(within(card).queryByTestId("icon-crown")).not.toBeInTheDocument()
    fireEvent.click(card)
    expect(onClick).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole("button", { name: "Reset password" }))
    expect(onReset).toHaveBeenCalledOnce()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it.each(["card", "item"] as const)("still disables interactions when disabled is explicitly set (type: %s)", (type) => {
    const onClick = vi.fn()
    renderWithMantine(<UserCard username={"disabled.card"} type={type} isDeactivated disabled onClick={onClick} />)

    fireEvent.click(screen.getByTestId("UserCard-disabled.card"))
    expect(onClick).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "disabled.card" })).toBeDisabled()
  })
})
