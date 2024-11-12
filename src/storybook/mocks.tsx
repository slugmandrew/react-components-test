import {
  Context,
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useState,
  MouseEvent,
  forwardRef,
  ForwardRefExoticComponent
} from "react"
import { Avatar, Group, Tooltip } from "@mantine/core"
import { NotificationDrawer } from "../lib/components/NotificationDrawer/NotificationDrawer"
import { ColorSchemeToggle } from "../lib/components/ColorSchemeToggle/ColorSchemeToggle"
import { ActionIcon } from "../lib/components/ActionIcon/ActionIcon"
import { AccountDrawer } from "../pages/AccountDrawer"
import { Button } from "../lib/components/Button/Button"

/**
 * Mock router context for simulating updates to the active path on mock link clicks
 */
export const MockRouterContext: Context<{ activePath: string, navigate?: (path: string) => void }> = createContext({ activePath: "/"})
export const useMockRouter = () => useContext(MockRouterContext)
export const MockRouterProvider: FC<{activePath: string} & PropsWithChildren> = ({ activePath, children }) => {
  const [path, setPath] = useState(activePath)
  const navigate = (path: string) => setPath(path)
  return (
    <MockRouterContext.Provider value={{ activePath: path, navigate }}>
    {children}
    </MockRouterContext.Provider>
  );
};

/**
 * Mock link component
 */
export const mockLinkPropName = "href"
export type MockLinkProps = {
  href: string
} & PropsWithChildren
export const MockLink: ForwardRefExoticComponent<MockLinkProps> = forwardRef<HTMLAnchorElement, MockLinkProps>(({href, children}, ref) => {
  const { navigate} = useMockRouter()
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    href?.length && navigate?.(href)
  }
  return <a ref={ref} onClick={handleClick}>{children}</a>
})

/**
 * Mock action icon buttons for App Layout header
 */
export const MockHeaderActions: FC = () =>
  <Group gap={20} pr={20}>
    <NotificationDrawer />
    <Tooltip label={"Theme Mode"}>
      <div>
        <ColorSchemeToggle />
      </div>
    </Tooltip>
    <ActionIcon variant="subtle" icon="grid-round-2" onClick={() => {}} size="md" />
    <Avatar size="45px" radius="xl" />
    <AccountDrawer />
  </Group>

/** Mock sign in button for App Layout header */
export const MockHeaderSignIn: FC = () => <Button leftIcon={"sign-in"}>Sign In</Button>
