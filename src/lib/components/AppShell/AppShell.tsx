import { FC, PropsWithChildren, ReactNode } from "react"
import { AppShell as MuiAppShell, Container } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import { Header } from "../Header/Header"
// import Sidebar from "../Sidebar/Sidebar"
import { FormpipeSidebarItem } from "../../../global/types"

/**
 * AppShell props
 * @prop appName - name of the application displayed in left side of header next to Formpipe logo (i.e. "Lasernet.config")
 * @prop headerRightSection - components to be rendered in the very right of header (i.e. action icons or sign in button)
 * @prop footerSection - footer component to be rendered, if not supplied ApShell removes the footer area from the layout
 * @prop sidebarItems - list of nav links for the sidebar
 */
export type AppShellProps = {
  appName: string
  headerRightSection?: ReactNode
  footerSection?: ReactNode
  sidebarItems: FormpipeSidebarItem[]
} & PropsWithChildren

/**
 * AppShell component used for rendering base layout of a Formpipe dashboard.
 */
export const AppShell: FC<AppShellProps> = (props) => {
  const { appName, headerRightSection, footerSection, children } = props
  const [opened, { toggle }] = useDisclosure()

  return (
    <MuiAppShell
      header={{ height: 65 }}
      navbar={{
        width: 60,
        breakpoint: "sm",
        collapsed: { mobile: !opened },
      }}
      footer={footerSection ? {height: 65} : {height: 0}}
      padding="md"
      bg="light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8))">
      <MuiAppShell.Header>
        <Header title={appName} opened={opened} toggle={toggle} rightSection={headerRightSection} />
      </MuiAppShell.Header>
      {footerSection && <MuiAppShell.Footer>
        {footerSection}
      </MuiAppShell.Footer>}
      <MuiAppShell.Navbar>
        {/*<Sidebar />*/}
      </MuiAppShell.Navbar>
      <MuiAppShell.Main>
        <Container size={1920} pt={20}>
          {children}
        </Container>
      </MuiAppShell.Main>
    </MuiAppShell>
  )
}
