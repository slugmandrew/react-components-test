import { AppShell, NavLink, Stack } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import { Header } from "Header"
import { Link, useLocation } from "wouter"
import { Routes } from "routes"
import { Router } from "Router"
import { Icon } from "lib/components/Icon/Icon"

function App() {
  const [opened, { toggle }] = useDisclosure()
  const [location] = useLocation()

  return (
    <AppShell
      header={{ height: { base: 60, md: 70, lg: 80 } }}
      navbar={{
        width: { base: 200, md: 250, lg: 300 },
        breakpoint: "sm",
        collapsed: { mobile: !opened },
      }}
      padding="md">
      <AppShell.Header>
        <Header opened={opened} toggle={toggle} />
      </AppShell.Header>
      <AppShell.Navbar>
        <Stack h={"100%"} justify={"space-between"}>
          <Stack gap={"xs"}>
            <NavLink component={Link} p={"md"} label={"Formpipe Components"} href={Routes.FormpipeComponents} active={location === Routes.FormpipeComponents} />
            <NavLink component={Link} p={"md"} label={"Mantine Components"} href={Routes.MantineComponents} active={location === Routes.MantineComponents} />
            <NavLink
              component={Link}
              p={"md"}
              label={"Notifications System"}
              href={Routes.NotificationsSystem}
              active={location === Routes.NotificationsSystem}
            />
          </Stack>
          <NavLink p={"md"} label={"System Settings"} leftSection={<Icon name={"gear-complex"} />} />
        </Stack>
      </AppShell.Navbar>
      <AppShell.Main h={"100%"}>
        <Router />
      </AppShell.Main>
    </AppShell>
  )
}

export default App
