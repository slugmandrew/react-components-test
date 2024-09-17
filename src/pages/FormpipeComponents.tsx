import { FC, useState } from "react"
import { Group } from "@mantine/core"
import { Title } from "lib/components/Title/Title"
import { ActionCard, Button, ColorSchemeToggle, Icon } from "lib/main"

export const FormpipeComponents: FC = () => {
  const [count, setCount] = useState(0)

  return (
    <>
      <Title subtitle>ActionCard</Title>

      <Group justify={"space-evenly"}>
        <ActionCard featured text={"Action Card"} icon={"rocket"} action={() => console.log("primary clicked")} />
        <ActionCard
          text={"Action Card"}
          icon={"rocket"}
          secondaryIcon={"arrow-down"}
          secondaryAction={() => console.log("secondary clicked")}
          secondaryToolTip={"Secondary action"}
          action={() => console.log("clicked")}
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

      <Button
        onClick={() => {
          console.log("clicked")
          setCount((count) => count + 1)
        }}>
        Click me
      </Button>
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
