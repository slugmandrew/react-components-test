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
