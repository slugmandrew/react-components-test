import { FC } from "react"
import { Burger, Group, Image, Title } from "@mantine/core"
import FormpipeLogo from "./public/formpipe-symbol.svg"
import { ActionIcon, ColorSchemeToggle, NotificationDrawer } from "lib/main"

export const Header: FC<{ opened: boolean; toggle: () => void }> = ({ opened, toggle }) => {
  return (
    <>
      <Group h="100%" px="md" justify={"space-between"}>
        <Group h={"100%"}>
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
          <Image p={"sm"} src={FormpipeLogo} h={"100%"} fit={"contain"} />
          <Title order={3}>Lasernet.example</Title>
        </Group>
        <Group h={"100%"}>
          <NotificationDrawer />
          <ColorSchemeToggle />
          <ActionIcon variant="subtle" icon={"grid-round-2"} />
          <ActionIcon variant="subtle" icon={"user"} />
        </Group>
      </Group>
    </>
  )
}
