import { FC } from "react"
import { Link, LinkProps, useLocation } from "wouter"
import { AppLayout, AppSwitcher, ColorSchemeToggle, FormpipeSidebarItem, Header, NotificationDrawer, Sidebar } from "./lib/main"
import { DemoAccountDrawer } from "./pages/AccountDrawer"
import { Routes } from "./routes"
import { Router } from "./Router"
import logoLightMode from "./assets/Lasernet-Archive-Logo-Primary-Dark.svg"
import logoDarkMode from "./assets/Lasernet-Archive-Logo-Off-White.svg"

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
        icon: "key",
      },
      {
        label: "SectionHeading",
        path: Routes.PlaywrightShowcase.SectionHeading,
        icon: "key",
      },
      {
        label: "UserCard",
        path: `${Routes.PlaywrightShowcase.UserCard}`,
        icon: "key",
      },
      // Panels
      {
        label: "Modal",
        path: `${Routes.PlaywrightShowcase.Modal}`,
        icon: "key",
      },
      {
        label: "SideDrawer",
        path: `${Routes.PlaywrightShowcase.SideDrawer}`,
        icon: "key",
      },
      {
        label: "SideDrawerTabbed",
        path: `${Routes.PlaywrightShowcase.SideDrawerTabbed}`,
        icon: "key",
      },
      {
        label: "SidePanel",
        path: `${Routes.PlaywrightShowcase.SidePanel}`,
        icon: "key",
      },
      // Inputs
      {
        label: "ToggleButtons",
        path: Routes.PlaywrightShowcase.ToggleButtons,
        icon: "key",
      },
      {
        label: "DatePicker",
        path: `${Routes.PlaywrightShowcase.DatePicker}`,
        icon: "key",
      },
      {
        label: "Input",
        path: `${Routes.PlaywrightShowcase.Input}`,
        icon: "key",
      },
      {
        label: "Select",
        path: `${Routes.PlaywrightShowcase.Select}`,
        icon: "key",
      },
      {
        label: "MultiSelect",
        path: `${Routes.PlaywrightShowcase.MultiSelect}`,
        icon: "key",
      },
      {
        label: "SegmentedControl",
        path: `${Routes.PlaywrightShowcase.SegmentedControl}`,
        icon: "key",
      },
      // Table
      {
        label: "Table",
        path: `${Routes.PlaywrightShowcase.Table}`,
        icon: "key",
      },
      // Loading, errors and navigation
      {
        label: "LoadingSpinner",
        path: Routes.PlaywrightShowcase.LoadingSpinner,
        icon: "key",
      },
      {
        label: "SuspenseSpinner",
        path: Routes.PlaywrightShowcase.SuspenseSpinner,
        icon: "key",
      },
      {
        label: "ErrorReference",
        path: Routes.PlaywrightShowcase.ErrorReference,
        icon: "key",
      },
      {
        label: "NotFound",
        path: Routes.PlaywrightShowcase.NotFound,
        icon: "key",
      },
      {
        label: "ErrorDisplay",
        path: Routes.PlaywrightShowcase.ErrorDisplay,
        icon: "key",
      },
      {
        label: "Boundary",
        path: Routes.PlaywrightShowcase.Boundary,
        icon: "key",
      },
      {
        label: "AppStatus",
        path: Routes.PlaywrightShowcase.AppStatus,
        icon: "key",
      },
      {
        label: "QuickNavigation",
        path: Routes.PlaywrightShowcase.QuickNavigation,
        icon: "key",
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
const App: FC = () => {
  const [location] = useLocation()
  return (
    <AppLayout
      header={
        <Header<LinkProps>
          LinkComponent={Link}
          linkPropName={"href"}
          logoLinkPath={Routes.Home}
          customConfig={{
            logoLightModeSrc: logoLightMode,
            logoDarkModeSrc: logoDarkMode,
            logoAlt: "Lasernet Archive home",
          }}
          rightSection={[<ColorSchemeToggle />, <NotificationDrawer />, <AppSwitcher />, <DemoAccountDrawer />]}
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
