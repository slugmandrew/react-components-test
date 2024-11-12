"use client"

import { FC, PropsWithChildren, ReactNode } from "react"
import { AppShell, Container } from "@mantine/core"
import { useGlobalStore } from "../../hooks/useGlobalStore"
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
 * AppLayout component used for rendering the base layout of a Formpipe dashboard/UI.
 */
export const AppLayout: FC<AppLayoutProps> = ({ header, sidebar, footer, children }) => {
  const [mobileSidebarExpanded] = useGlobalStore((state) => [state.sidebarExpanded])
  const [desktopSidebarIsExpanded] = useDesktopSidebarExpandedStorage()

  return (
    <AppShell
      header={{ height: 65 }}
      navbar={{
        width: { base: "100%", sm: desktopSidebarIsExpanded ? 300 : 60 },
        breakpoint: "sm",
        collapsed: { mobile: !mobileSidebarExpanded, desktop: !sidebar },
      }}
      footer={{ height: 45, collapsed: !footer }}
      padding="md"
      bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8))">
      <AppShell.Header>
        {header}
      </AppShell.Header>
      {sidebar && <AppShell.Navbar>
        {sidebar}
      </AppShell.Navbar>}
      {footer && <AppShell.Footer>
        {footer}
      </AppShell.Footer>}
      <AppShell.Main>
        <Container size={1920} pt={20}>
          {children}
        </Container>
      </AppShell.Main>
    </AppShell>
  )
}

