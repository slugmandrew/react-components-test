import { Context, createContext, FC, PropsWithChildren, useContext, useState, MouseEvent, forwardRef, ForwardRefExoticComponent, ReactNode } from "react"
import { Anchor, Avatar, Breadcrumbs, Group, Text } from "@mantine/core"
import { NotificationDrawer } from "../lib/components/NotificationDrawer/NotificationDrawer"
import { ColorSchemeToggle } from "../lib/components/ColorSchemeToggle/ColorSchemeToggle"
import { DemoAccountDrawer } from "../pages/AccountDrawer"
import { Button } from "../lib/components/Button/Button"
import { FormpipeSidebarItem } from "../global/types"
import { AppSwitcher } from "../lib/components/AppSwitcher/AppSwitcher"

/**
 * Mock router context for simulating updates to the active path on mock link clicks
 */
export const MockRouterContext: Context<{ activePath: string; navigate?: (path: string) => void }> = createContext({ activePath: "/" })
/** Read the current story route and navigation callback from the nearest mock provider. */
export const useMockRouter = () => useContext(MockRouterContext)
export const MockRouterProvider: FC<{ activePath: string } & PropsWithChildren> = ({ activePath, children }) => {
  const [path, setPath] = useState(activePath)
  const navigate = (path: string) => setPath(path)
  return <MockRouterContext.Provider value={{ activePath: path, navigate }}>{children}</MockRouterContext.Provider>
}

/**
 * Mock link component
 */
export const mockLinkPropName = "href"
export type MockLinkProps = {
  href: string
} & PropsWithChildren &
  React.AnchorHTMLAttributes<HTMLAnchorElement>
export const MockLink: ForwardRefExoticComponent<MockLinkProps> = forwardRef<HTMLAnchorElement, MockLinkProps>(({ href, children, onClick, ...rest }, ref) => {
  const { navigate } = useMockRouter()
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (!e.defaultPrevented) {
      e.preventDefault()
      href?.length && navigate?.(href)
    }
  }
  return (
    <a ref={ref} onClick={handleClick} href={href} {...rest}>
      {children}
    </a>
  )
})

/**
 * Mock action icon buttons for App Layout header
 */
export const MockHeaderActions: ReactNode[] = [<ColorSchemeToggle />, <NotificationDrawer />, <AppSwitcher />, <DemoAccountDrawer />]

/** Mock sign in button for App Layout header */
export const MockHeaderSignIn: ReactNode[] = [<Button leftIcon={"sign-in"}>Sign In</Button>]

/** Mock breadcrumb items */
const items = [
  { title: "Library", href: "#" },
  { title: "Components", href: "#" },
  { title: "Header", href: "#" },
].map((item, index) => (
  <Anchor href={item.href} key={index} c={"light-dark(var(--mantine-color-dark-4), var(--mantine-color-gray-3))"}>
    <Text size={"xs"} fw={600}>
      {item.title}
    </Text>
  </Anchor>
))

/** Mock breadcrumbs component */
export const MockBreadcrumbs: FC = () => (
  <Breadcrumbs separator="→" separatorMargin="md" mt={5}>
    {items}
  </Breadcrumbs>
)

/** mock bottom navigation link */
export const mockBottomLinkItem: FormpipeSidebarItem = {
  label: "System Settings",
  icon: "gears",
  path: "/system-settings",
}
