import React, { FC } from "react"
import { CloseButton, Divider, Group, ScrollArea, Stack, Text, Title, Tooltip, Transition } from "@mantine/core"
import { useGlobalStore } from "../lib/hooks/useGlobalStore"
import { ActionIcon } from "../lib/components/ActionIcon/ActionIcon"
import { SideDrawer } from "../lib/components/SideDrawer/SideDrawer"
import { Button } from "../lib/components/Button/Button"

export const AccountDrawer: FC = () => {
  const { activeSidePanel, setActiveSidePanel } = useGlobalStore()
  const opened = activeSidePanel === "account"
  const toggle = () => setActiveSidePanel(opened ? "none" : "account")
  const close = () => setActiveSidePanel("none")

  function signOut() {
    console.log("Signing out...")
    alert("Signing out...")
  }

  return (
    <>
      <Tooltip label={"Account"}>
        <div>
          <ActionIcon variant="subtle" aria-label="Account Drawer" icon={"user"} onClick={toggle} data-selected={opened} />
        </div>
      </Tooltip>
      <Transition mounted={opened} transition="slide-left" duration={200} timingFunction="ease">
        {(transitionStyles) => (
          <SideDrawer
            header={
              <Group justify={"space-between"} p={"md"} px={"lg"}>
                <Text pt={5} fz={"md"} fw={700}>
                  Account Info
                </Text>
                <Group justify={"flex-start"}>
                  <Button variant={"filled"} size={"xs"} onClick={signOut}>
                    Sign out
                  </Button>
                  <Divider orientation={"vertical"} />
                  <CloseButton size={"md"} onClick={close} />
                </Group>
              </Group>
            }
            content={
              <ScrollArea>
                <Stack p={"md"} px={"lg"} justify={"space-between"} h={"100%"}>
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
              </ScrollArea>
            }
            style={{ ...transitionStyles }}
          />
        )}
      </Transition>
    </>
  )
}
