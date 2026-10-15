import { fireEvent, screen, within } from "@testing-library/react"
import { UserCard } from "components/UserCard/UserCard"
import { renderWithMantine } from "./renderWithMantine"
import { registerIcons } from "../../src/global/icons"

beforeAll(() => registerIcons())

describe("UserCard", () => {
  it("renders both group display modes and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(
      <>
        <UserCard username="ada" fullName="Ada Lovelace" isAdmin groups={["Authors", "Analysts"]} avatarUrl="avatar.png" onClick={onClick} />
        <UserCard username="grace" groups={["Engineering", "Support", "Admin", "Reviewers"]} />
      </>,
    )

    fireEvent.click(screen.getByTestId("UserCard-ada"))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("2 more")).toBeInTheDocument()
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument()
  })
})

describe("UserCard status icon", () => {
  it.each([undefined, true])("shows user and admin icons when active (userActive: %s)", (userActive) => {
    renderWithMantine(
      <>
        <UserCard username="user" userActive={userActive} />
        <UserCard username="admin" isAdmin userActive={userActive} />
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
        userActive={false}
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
    fireEvent.click(within(card).getByLabelText("Secondary Actions"))
    fireEvent.click(screen.getByText("Reset password"))
    expect(onReset).toHaveBeenCalledOnce()
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("still disables card interactions when disabled is explicitly set", () => {
    const onClick = vi.fn()
    renderWithMantine(<UserCard username="disabled.card" userActive={false} disabled onClick={onClick} />)

    fireEvent.click(screen.getByTestId("UserCard-disabled.card"))
    expect(onClick).not.toHaveBeenCalled()
    expect(screen.queryByRole("button", { name: "disabled.card" })).not.toBeInTheDocument()
  })
})
