import { Header } from "lib/components/Header/Header"
import { Link, LinkProps, useLocation } from "wouter"
import { Group } from "@mantine/core"
import { Routes } from "routes"
import { Router } from "Router"
import { AppLayout, Sidebar, FormpipeSidebarItem, NotificationDrawer } from "lib/main"
import { AccountDrawer } from "./pages/AccountDrawer"

/**
 * Mini app routes
 */
const sidebarItems: FormpipeSidebarItem[] = [
  {
    label: "Formpipe Components",
    path: Routes.FormpipeComponents,
    icon: "shapes"
  },
  {
    label: "Mantine Components",
    path: Routes.MantineComponents,
    icon: "boxes-stacked"
  },
  {
    label: "Notifications System",
    path: Routes.NotificationsSystem,
    icon: "bell",
  },
  {
    label: "System Settings",
    icon: "gears"
  }
]

/**
 * This mini app is useful for showcasing / testing components that require more than just storybook.
 */
function App() {
  const [location] = useLocation()
  return (
    <AppLayout
      header={
        <Header<LinkProps>
          LinkComponent={Link}
          linkPropName={"href"}
          logoLinkPath={Routes.FormpipeComponents}
          title={"Formpipe.components"}
          rightSection={
            <Group>
              <NotificationDrawer />
              <AccountDrawer />
            </Group>}
          />}
      sidebar={<Sidebar<LinkProps> LinkComponent={Link} linkPropName={"href"} activePath={location} items={sidebarItems} />}
    >
      <Router />
    </AppLayout>
  )
}

export default App
