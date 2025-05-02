import React, { FC } from "react"
import { Group, Stack, Text, Title } from "@mantine/core"
import { ActionIcon } from "../lib/components/ActionIcon/ActionIcon"
import { SideDrawer } from "../lib/components/SideDrawer/SideDrawer"
import { Button } from "../lib/components/Button/Button"
import { useSideDrawer } from "../lib/hooks/useSideDrawer"

export const AccountDrawer: FC = () => {
  const { opened, toggle } = useSideDrawer("account", "header")

  function signOut() {
    console.log("Signing out...")
    alert("Signing out...")
  }

  return (
    <>
      <ActionIcon variant="subtle" aria-label="Account Drawer" icon={"user"} onClick={toggle} data-selected={opened} tooltip={"Account"} />
      <SideDrawer
        name={"account"}
        location={"header"}
        title={"Account Info"}
        headerContent={
          <Button size={"xs"} onClick={signOut}>
            Sign out
          </Button>
        }>
        <Stack>
          <Title order={6} pt={5} fz={"sm"} fw={700}>
            ACCOUNT DETAILS
          </Title>
          <Group>
            <Button leftIcon={"arrow-up-right-from-square"} variant="outline" onClick={() => console.log("Manage your Formpipe account")}>
              Manage your Formpipe account
            </Button>
          </Group>
          <Title order={6} pt={5} fz={"sm"} fw={700}>
            LICENSING DETAILS
          </Title>
          <Group>
            <Text>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</Text>
          </Group>
          <Title order={6} pt={5} fz={"sm"} fw={700}>
            TECHNICAL INFORMATION
          </Title>
          <Group>
            <Text>Autoform DM has a fully-functional REST API.</Text>
          </Group>
          <Group>
            <Button leftIcon={"arrow-up-right-from-square"} variant="outline" onClick={() => console.log("View REST API documentation")}>
              View REST API documentation
            </Button>
          </Group>
        </Stack>
      </SideDrawer>
    </>
  )
}
