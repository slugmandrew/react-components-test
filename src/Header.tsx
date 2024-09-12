import { FC } from "react"
import { Burger, Group, Image, Title } from "@mantine/core"
import FormpipeLogo from "./public/formpipe-symbol.svg"
import { ActionIcon, ColorSchemeToggle, NotificationDrawer } from "lib/main"
import { AccountDrawer } from "pages/AccountDrawer"

export const Header: FC<{ opened: boolean; toggle: () => void }> = ({ opened, toggle }) => (
  <>
    <Group h="100%" px="md" justify={"space-between"} wrap={"nowrap"}>
      <Group h={"100%"} wrap={"nowrap"}>
        <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
        <Image p={"sm"} src={FormpipeLogo} h={"100%"} fit={"contain"} />
        <Title order={4}>Lasernet.example</Title>
      </Group>
      <Group h={"100%"} wrap={"nowrap"}>
        <NotificationDrawer />
        <ColorSchemeToggle />
        <ActionIcon variant="subtle" icon={"grid-round-2"} />
        <AccountDrawer />
      </Group>
    </Group>
  </>
)
