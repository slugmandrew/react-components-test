import { FC } from "react"
import { Tabs } from "@mantine/core"
import { CardGrid } from "components/CardGrid/CardGrid"
import { ActionCard } from "components/ActionCard/ActionCard"
import { ListItem } from "components/ListItem/ListItem"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Page } from "components/Page/Page"

export const ActionCardPage: FC = () => {
  const toast = useSimpleToast()
  const density = new URLSearchParams(window.location.search).get("density") === "compact" ? "compact" : "regular"

  return (
    <Page
      header={{
        title: "ActionCard Showcase",
        highlight: "ActionCard",
        description: "This is a showcase of the ActionCard component.",
      }}>
      <CardGrid>
        <ActionCard
          density={density}
          itemText={"Action Card 1"}
          details={"This is the first action card."}
          summary={"This is the first action card."}
          onClick={() => toast("Action Card 1 clicked!")}
          icon={"star"}
        />
        <ActionCard
          density={density}
          itemText={"Action Card 2"}
          accentColor={"orange"}
          details={"This is the second action card."}
          summary={"This is the second action card."}
          onClick={() => toast("Action Card 2 clicked!")}
          icon={"star"}
          secondaryActions={[
            { icon: "bell", label: "Secondary Action 1", onClick: () => toast("Secondary Action 1 clicked!") },
            { icon: "bell", label: "Secondary Action 2", color: "red", onClick: () => toast("Secondary Action 2 clicked!") },
            { icon: [{ name: "file" }, { name: "pen-to-square" }], label: 'Review "draft" [v2]', onClick: () => toast("Reviewed draft!") },
          ]}
        />
        <ActionCard
          density={density}
          itemText={"Action Card 3"}
          details={"This is the third action card."}
          summary={"This is the third action card."}
          onClick={() => toast("Action Card 3 clicked!")}
          icon={"star"}
          disabled
        />
        <ActionCard
          density={density}
          itemText={"Action Card 4"}
          details={"This is the fourth action card."}
          summary={"This is the fourth action card."}
          icon={"star"}
          secondaryActions={[
            { icon: "bell", label: "Secondary Action 1", onClick: () => toast("Secondary Action 1 on card four clicked!") },
            { icon: "bell", label: "Secondary Action 2", onClick: () => toast("Secondary Action 2 on card four clicked!") },
            { icon: [{ name: "file" }, { name: "pen-to-square" }], label: 'Review "draft" [v2]', onClick: () => toast("Reviewed draft on card four!") },
          ]}
        />
      </CardGrid>
      <Tabs defaultValue={"first"} keepMounted>
        <Tabs.List aria-label={"Card examples"}>
          <Tabs.Tab value={"first"}>First example</Tabs.Tab>
          <Tabs.Tab value={"second"}>Second example</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value={"first"}>
          <ActionCard itemText={"Tabbed card"} icon={"file"} details={"First tab content"} />
          <ListItem type={"item"} itemText={"Tabbed list item"} icon={"file"} onClick={() => toast("First list item clicked!")} />
        </Tabs.Panel>
        <Tabs.Panel value={"second"}>
          <ActionCard itemText={"Tabbed card"} icon={"file"} details={"Second tab content"} />
          <ListItem type={"card"} itemText={"Tabbed list item"} icon={"file"} onClick={() => toast("Second list item clicked!")} />
        </Tabs.Panel>
      </Tabs>
    </Page>
  )
}
