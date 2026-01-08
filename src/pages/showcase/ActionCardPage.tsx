import { FC } from "react"
import { Title } from "components/Title/Title"
import { CardGrid } from "components/CardGrid/CardGrid"
import { ActionCard } from "components/ActionCard/ActionCard"
import { Stack } from "@mantine/core"
import { useSimpleToast } from "../../hooks/UseSimpleToast"

export const ActionCardPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Stack>
      <Title>ActionCard Showcase</Title>
      <CardGrid>
        <ActionCard text="Action Card 1" secondaryText="This is the first action card." onClick={() => alert("Action Card 1 clicked!")} icon={"star"} />
        <ActionCard
          text="Action Card 2"
          secondaryText="This is the second action card."
          onClick={() => alert("Action Card 2 clicked!")}
          icon={"star"}
          secondaryActions={[
            { label: "Secondary Action 1", onClick: () => toast("Secondary Action 1 clicked!") },
            { label: "Secondary Action 2", onClick: () => toast("Secondary Action 2 clicked!") },
          ]}
        />
        <ActionCard text="Action Card 3" secondaryText="This is the third action card." onClick={() => alert("Action Card 3 clicked!")} icon={"star"} />
      </CardGrid>
    </Stack>
  )
}
