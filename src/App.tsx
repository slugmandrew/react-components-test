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
    label: "Home",
    path: Routes.Home,
    icon: "house-chimney",
  },
  {
    label: "Playwright Showcase",
    path: Routes.PlaywrightShowcase.Main,
    icon: "list-ul",
    subItems: [
      // Cards
      {
        label: "ActionCard",
        path: `${Routes.PlaywrightShowcase.ActionCard}`,
      },
      {
        label: "UserCard",
        path: `${Routes.PlaywrightShowcase.UserCard}`,
      },
      // Panels
      {
        label: "Modal",
        path: `${Routes.PlaywrightShowcase.Modal}`,
      },
      {
        label: "SideDrawer",
        path: `${Routes.PlaywrightShowcase.SideDrawer}`,
      },
      {
        label: "SideDrawerTabbed",
        path: `${Routes.PlaywrightShowcase.SideDrawerTabbed}`,
      },
      {
        label: "SidePanel",
        path: `${Routes.PlaywrightShowcase.SidePanel}`,
      },
      // Inputs
      {
        label: "DatePicker",
        path: `${Routes.PlaywrightShowcase.DatePicker}`,
      },
      {
        label: "Input",
        path: `${Routes.PlaywrightShowcase.Input}`,
      },
      {
        label: "Select",
        path: `${Routes.PlaywrightShowcase.Select}`,
      },
      {
        label: "MultiSelect",
        path: `${Routes.PlaywrightShowcase.MultiSelect}`,
      },
      {
        label: "SegmentedControl",
        path: `${Routes.PlaywrightShowcase.SegmentedControl}`,
      },
      // Table
      {
        label: "Table",
        path: `${Routes.PlaywrightShowcase.Table}`,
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
