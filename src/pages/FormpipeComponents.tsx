import { FC, useEffect, useMemo, useState } from "react"
import { Group, Stack } from "@mantine/core"
import { ActionCard, ActionIcon, Button, ColorSchemeToggle, Icon, SideDrawerTabbed, useSideDrawer } from "../lib/main"
import { Title } from "../lib/components/Title/Title"

const Tab: FC = () => {
  console.log("Running tab")
  return <div>Test content</div>
}

export const FormpipeComponents: FC = () => {
  const [count, setCount] = useState(0)
  const { open, toggle } = useSideDrawer("my-side-drawer", "right")

  useEffect(open, [open])

  const tabs = useMemo(
    () => [
      { id: "test", title: "Test", content: <Tab /> },
      { id: "test2", title: "Test2", content: <Tab /> },
    ],
    [],
  )

  return (
    <>
      <Title subtitle>ActionCard</Title>

      <SideDrawerTabbed
        name={"my-side-drawer"}
        location={"right"}
        keepMounted
        expandable
        pinnable
        tabs={tabs}
        mainTabControl={
          <Group justify={"center"} align={"center"} py={"md"}>
            <ActionIcon variant={"subtle"} icon={"arrow-left"} aria-label={"Go to previous tab"} />
            Document 345345 - (1 of 2 selected)
            <ActionIcon variant={"subtle"} icon={"arrow-right"} aria-label={"Go to next tab"} />
          </Group>
        }
      />

      <Group justify={"space-evenly"}>
        <ActionCard featured text={"Action Card"} icon={"rocket"} onClick={() => console.log("primary clicked")} />
        <ActionCard
          text={"Action Card"}
          icon={"rocket"}
          secondaryActions={[
            {
              icon: "arrow-down",
              label: "Do Something",
              onClick: () => console.log("Secondary clicked"),
            },
          ]}
          onClick={() => console.log("Primary clicked")}
        />
      </Group>

      <Title subtitle>Button</Title>
      <Title subtitle>Card</Title>
      <Title subtitle>Checkbox</Title>
      <Title subtitle>ColorSchemeToggle</Title>

      <ColorSchemeToggle />

      <Title subtitle>ExpandablePanel</Title>

      <Title subtitle>Icon</Title>
      <Icon name={"user-pen"} size={"2xs"} />
      <Icon name={"user-pen"} size={"xs"} />
      <Icon name={"user-pen"} size={"sm"} />
      <Icon name={"user-pen"} size={"md"} />
      <Icon name={"user-pen"} size={"lg"} />
      <Icon name={"user-pen"} size={"xl"} />
      <Icon name={"user-pen"} size={"2xl"} />

      <Title subtitle>Paper</Title>
      <Title subtitle>Tabs</Title>
      <Title subtitle>TextInput</Title>
      <Title subtitle>Title</Title>

      <Stack>
        <div>
          <Button onClick={toggle}>Toggle Tabbed Side Drawer</Button>
        </div>
        <div>
          <Button
            onClick={() => {
              console.log("clicked")
              setCount((count) => count + 1)
            }}>
            Click me
          </Button>
        </div>
      </Stack>
      <div>
        <pre>count is {count}</pre>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">Click on the Vite and React logos to learn more</p>
    </>
  )
}
