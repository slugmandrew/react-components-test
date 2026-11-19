import { FC } from "react"
import { CardGrid } from "components/CardGrid/CardGrid"
import { UserCard } from "components/UserCard/UserCard"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Page } from "components/Page/Page"

export const UserCardPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Page
      header={{
        title: "UserCard Showcase",
        description: "This page showcases the UserCard component.",
        highlight: "UserCard",
      }}>
      <CardGrid>
        <UserCard username="user-one" onClick={() => toast("User Card 1 clicked!")} groups={["group-one"]} type="card" density={"compact"} />
        <UserCard
          username="user-two"
          onClick={() => toast("User Card 2 clicked!")}
          type="card"
          density={"compact"}
          secondaryActions={[
            { icon: "bell", label: "User Action 1", onClick: () => toast("User Action 1 clicked!") },
            { icon: "calendar", label: "User Action 2", onClick: () => toast("User Action 2 clicked!") },
          ]}
          groups={["group-one", "group-two"]}
        />
        <UserCard
          username="user-three"
          type="card"
          density={"compact"}
          onClick={() => toast("User Card 3 clicked!")}
          groups={["group-one", "group-three"]}
          disabled
        />
        <UserCard
          username="user-four"
          type="card"
          density={"compact"}
          secondaryActions={[
            { icon: "bell", label: "User Action 1", onClick: () => toast("User Action 1 clicked!") },
            { icon: "calendar", label: "User Action 2", onClick: () => toast("User Action 2 clicked!") },
          ]}
          groups={["group-four"]}
        />
      </CardGrid>
    </Page>
  )
}
