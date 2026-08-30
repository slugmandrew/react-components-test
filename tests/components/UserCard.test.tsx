import { fireEvent, screen } from "@testing-library/react"
import { UserCard } from "components/UserCard/UserCard"
import { renderWithMantine } from "./renderWithMantine"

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
