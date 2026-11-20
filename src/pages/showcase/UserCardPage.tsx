import { FC } from "react"
import { CardGrid } from "components/CardGrid/CardGrid"
import { UserCard } from "components/UserCard/UserCard"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Page } from "components/Page/Page"

export const UserCardPage: FC = () => {
  const toast = useSimpleToast()
  const params = new URLSearchParams(window.location.search)
  const density = params.get("density") === "regular" ? "regular" : "compact"
  const type = params.get("type") === "item" ? "item" : "card"

  return (
    <Page
      header={{
        title: "UserCard Showcase",
        description: "This page showcases the UserCard component.",
        highlight: "UserCard",
      }}>
      <CardGrid>
        <UserCard
          username={"user-one"}
          fullName={"User One"}
          secondaryActions={[]}
          onClick={() => toast("User Card 1 clicked!")}
          groups={["group-one"]}
          type={type}
          density={density}
        />
        <UserCard
          username={"user-two"}
          onClick={() => toast("User Card 2 clicked!")}
          type={type}
          density={density}
          secondaryActions={[
            { icon: "bell", label: "User Action 1", onClick: () => toast("User Action 1 clicked!") },
            { icon: "calendar", label: "User Action 2", onClick: () => toast("User Action 2 clicked!") },
          ]}
          groups={["group-one", "group-two"]}
        />
        <UserCard
          username={"user-three"}
          type={type}
          density={density}
          onClick={() => toast("User Card 3 clicked!")}
          groups={["group-one", "group-three"]}
          disabled
        />
        <UserCard
          username={"user-four"}
          type={type}
          density={density}
          secondaryActions={[
            { icon: "bell", label: "User Action 1", onClick: () => toast("User Action 1 on user-four clicked!") },
            { icon: "calendar", label: "User Action 2", onClick: () => toast("User Action 2 on user-four clicked!") },
          ]}
          groups={["group-four"]}
        />
      </CardGrid>
    </Page>
  )
}
