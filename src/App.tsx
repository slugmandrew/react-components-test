import { Link, LinkProps, useLocation } from "wouter"
import { AppLayout, AppSwitcher, ColorSchemeToggle, FormpipeSidebarItem, Header, NotificationDrawer, Sidebar } from "./lib/main"
import { AccountDrawer } from "./pages/AccountDrawer"
import { Routes } from "./routes"
import { Router } from "./Router"

/**
 * Mini app routes
 */
const sidebarItems: FormpipeSidebarItem[] = [
  {
    label: "Playwright Showcase",
    path: Routes.PlaywrightShowcase.Main,
    icon: "list-ul",
    subItems: [
      {
        label: "ActionCard",
        path: `${Routes.PlaywrightShowcase.ActionCard}`,
      },
      {
        label: "UserCard",
        path: `${Routes.PlaywrightShowcase.UserCard}`,
      },
      {
        label: "Modal",
        path: `${Routes.PlaywrightShowcase.Modal}`,
      },
    ],
  },
  {
    label: "Notifications System",
    path: Routes.NotificationsSystem,
    icon: "bell",
  },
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
          logoLinkPath={Routes.Home}
          title={"Shared Components"}
          rightSection={[<ColorSchemeToggle />, <NotificationDrawer />, <AppSwitcher />, <AccountDrawer />]}
        />
      }
      sidebar={
        <Sidebar<LinkProps>
          LinkComponent={Link}
          linkPropName={"href"}
          activePath={location}
          items={sidebarItems}
          bottomLinkItem={{
            label: "Settings",
            path: Routes.Settings,
            icon: "gear-complex",
          }}
        />
      }>
      <Router />
    </AppLayout>
  )
}

export default App
