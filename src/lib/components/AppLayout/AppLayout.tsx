import { FC, PropsWithChildren, ReactNode } from "react"
import { AppShell, Box } from "@mantine/core"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { useShallow } from "zustand/react/shallow"
import { useDesktopSidebarExpandedStorage } from "../../hooks/useDesktopSidebarExpandedStorage"

/**
 * AppLayout props
 * @prop header - header component to be rendered, it is assumed that this will be required in any consuming application
 * @prop sidebar - sidebar component to be rendered, if not supplied AppLayout removes the sidebar area from the layout
 * @prop footer - footer component to be rendered, if not supplied AppLayout removes the footer area from the layout
 */
export type AppLayoutProps = {
  header: ReactNode
  sidebar?: ReactNode
  footer?: ReactNode
} & PropsWithChildren

/**
 * AppLayout component used for rendering the base layout of a Lasernet Group dashboard/UI.
 */
export const AppLayout: FC<AppLayoutProps> = ({ header, sidebar, footer, children }) => {
  const [mobileSidebarExpanded] = useGlobalStore(useShallow((state) => [state.sidebarExpanded]))
  const [desktopSidebarIsExpanded] = useDesktopSidebarExpandedStorage()

  return (
    <AppShell
      header={{ height: { base: 45, md: 65 } }}
      navbar={{
        width: { base: "100%", md: desktopSidebarIsExpanded ? 300 : 60 },
        breakpoint: "md",
        collapsed: { mobile: !mobileSidebarExpanded, desktop: !sidebar },
      }}
      footer={{ height: 45, collapsed: !footer }}
      padding={0}>
      <AppShell.Header>{header}</AppShell.Header>
      {/** Desktop sidebar styling */}
      {sidebar && (
        <AppShell.Navbar visibleFrom={"md"} style={{ borderRight: "solid 1px light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4))" }}>
          {sidebar}
        </AppShell.Navbar>
      )}
      {/** Mobile sidebar styling */}
      {sidebar && (
        // Set z-index to be higher than header/page side drawers if in mobile
        <AppShell.Navbar hiddenFrom={"md"} style={{ border: "none", zIndex: mobileSidebarExpanded ? 113 : 100 }}>
          {sidebar}
        </AppShell.Navbar>
      )}
      {footer && <AppShell.Footer>{footer}</AppShell.Footer>}
      <AppShell.Main>
        <Box p={0}>{children}</Box>
      </AppShell.Main>
    </AppShell>
  )
}
