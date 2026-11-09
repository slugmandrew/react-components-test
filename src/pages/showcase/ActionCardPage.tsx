import { FC } from "react"
import { CardGrid } from "components/CardGrid/CardGrid"
import { ActionCard } from "components/ActionCard/ActionCard"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Page } from "components/Page/Page"

export const ActionCardPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Page
      header={{
        title: "ActionCard Showcase",
        highlight: "ActionCard",
        description: "This is a showcase of the ActionCard component.",
      }}>
      <CardGrid>
        <ActionCard itemText="Action Card 1" secondaryText="This is the first action card." onClick={() => toast("Action Card 1 clicked!")} icon={"star"} />
        <ActionCard
          itemText="Action Card 2"
          secondaryText="This is the second action card."
          onClick={() => toast("Action Card 2 clicked!")}
          icon={"star"}
          secondaryActions={[
            { icon: "bell", label: "Secondary Action 1", onClick: () => toast("Secondary Action 1 clicked!") },
            { icon: "bell", label: "Secondary Action 2", onClick: () => toast("Secondary Action 2 clicked!") },
          ]}
        />
        <ActionCard
          itemText="Action Card 3"
          secondaryText="This is the third action card."
          onClick={() => toast("Action Card 3 clicked!")}
          icon={"star"}
          disabled
        />
        <ActionCard
          itemText="Action Card 4"
          secondaryText="This is the fourth action card."
          icon={"star"}
          secondaryActions={[
            { icon: "bell", label: "Secondary Action 1", onClick: () => toast("Secondary Action 1 clicked!") },
            { icon: "bell", label: "Secondary Action 2", onClick: () => toast("Secondary Action 2 clicked!") },
          ]}
        />
      </CardGrid>
    </Page>
  )
}
