import { AppShell, NavLink, Stack } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import { Header } from "lib/components/Header/Header"
import { Link, useLocation } from "wouter"
import { Routes } from "routes"
import { Router } from "Router"
import { Icon } from "lib/main"
import classes from "./App.module.css"

/**
 * This mini app is useful for showcasing / testing components that require more than just storybook.
 */
function App() {
  const [opened, { toggle }] = useDisclosure()
  const [location] = useLocation()
  return (
    <AppShell
      header={{ height: 65 }}
      navbar={{
        width: { base: 200, md: 250, lg: 300 },
        breakpoint: "sm",
        collapsed: { mobile: !opened },
      }}
      padding="md">
      <AppShell.Header className={classes.header}>
        <Header title={"Formpipe.shared-components"} opened={opened} toggle={toggle} />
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
