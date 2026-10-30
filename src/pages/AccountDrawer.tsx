import { FC } from "react"
import { Group, Text, Title } from "@mantine/core"
import { AccountDrawer } from "../lib/components/AccountDrawer/AccountDrawer"
import { Button } from "../lib/components/Button/Button"

export const DemoAccountDrawer: FC = () => {
  function signOut() {
    console.log("Signing out...")
    alert("Signing out...")
  }

  return (
    <AccountDrawer name={"account"} username={"Alex Example"} onSignOut={signOut}>
      <Title order={6} pt={5} fz={"sm"} fw={700}>
        ACCOUNT DETAILS
      </Title>
      <Group>
        <Button leftIcon={"arrow-up-right-from-square"} variant="outline" onClick={() => console.log("Manage your Lasernet account")}>
          Manage your Lasernet account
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
    </AccountDrawer>
  )
}
