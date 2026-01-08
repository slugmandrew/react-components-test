import { FC } from "react"
import { Title } from "components/Title/Title"
import { CardGrid } from "components/CardGrid/CardGrid"
import { UserCard } from "components/UserCard/UserCard"
import { Stack } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"

export const UserCardPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Stack>
      <Title>UserCard Showcase</Title>
      <CardGrid>
        <UserCard username="user-one" onClick={() => alert("User Card 1 clicked!")} />
        <UserCard
          username="user-two"
          onClick={() => alert("User Card 2 clicked!")}
          secondaryActions={[
            { icon: "bell", label: "User Action 1", onClick: () => toast("User Action 1 clicked!") },
            { icon: "calendar", label: "User Action 2", onClick: () => toast("User Action 2 clicked!") },
          ]}
        />
        <UserCard username="user-three" onClick={() => alert("User Card 1 clicked!")} />
      </CardGrid>
    </Stack>
  )
}
