import { ComponentType, ReactNode } from "react"
import { Box, Group, Paper } from "@mantine/core"
import { HeaderBurgerButton } from "./HeaderBurgerButton"
import { HeaderLogos, type HeaderLogoProps } from "./HeaderLogos"
import { useIsMobile } from "../../hooks/useIsMobile"
import { wrapNodeList } from "../../../utils/nodes"

export type { CustomLogoConfig } from "./HeaderLogos"

/**
 * Header props
 * @param LinkComponent - component to be used for logo link
 * @param linkPropName - "path" prop name of passed Link component (e.g. Next.js' Link uses "href")
 * @param logoLinkPath - route path that should be navigated to on logo click
 * @param customConfig - complete customer-logo configuration for light and dark modes
 * @param title - product title displayed alongside the default Lasernet logo
 * @param rightSection - optional component to be rendered on the right hand side of the header
 * @param leftSection - optional component to be rendered on the left hand side of the header, right of logo & title
 */
export type HeaderProps<T> = HeaderLogoProps & {
  LinkComponent: ComponentType<T>
  linkPropName: keyof T
  logoLinkPath: string
  rightSection?: ReactNode[]
  leftSection?: ReactNode
  showHamburger?: boolean
}

/**
 * Header component that is used as part of the App Layout.
 *
 * Similar to Sidebar, a LinkComponent is passed to allow the header logo link to be used with any routing library. (See
 * Sidebar for details).
 *
 * Branding is configured in one of two ways: a complete custom configuration containing light and dark logo sources
 * plus accessible alt text, or a product title displayed alongside the default Lasernet crest. Custom logo sources
 * should ideally be SVGs; sizing and positioning are handled by the Header component. If a custom logo cannot be loaded,
 * the default crest is rendered as a fallback.
 */
export const Header = <T,>(props: HeaderProps<T>) => {
  const { LinkComponent, linkPropName, logoLinkPath, rightSection, leftSection, showHamburger = true } = props
  const isMobile = useIsMobile()

  const logoAriaLabel = props.customConfig ? props.customConfig.logoAlt : typeof props.title === "string" ? props.title : "Home"

  return (
    <Paper h="100%" bg={"light-dark(var(--mantine-color-white), var(--mantine-color-dark-9))"}>
      <Group h="100%" px="md" justify={"space-between"} wrap={"nowrap"}>
        <Group gap={5} h={"100%"} wrap={"nowrap"}>
          {showHamburger && <HeaderBurgerButton />}
          <LinkComponent
            {...({ [linkPropName]: logoLinkPath } as T)}
            style={{ textDecoration: "none", color: "light-dark(var(--mantine-color-gray-9), var(--mantine-color-gray-1))" }}
            aria-label={logoAriaLabel}>
            {props.customConfig ? <HeaderLogos customConfig={props.customConfig} /> : <HeaderLogos title={props.title} />}
          </LinkComponent>
          {leftSection && (
            <Box pl={20} visibleFrom={"md"}>
              {leftSection}
            </Box>
          )}
        </Group>
        {rightSection && <Group gap={isMobile ? "xs" : "md"}>{wrapNodeList(rightSection)}</Group>}
      </Group>
    </Paper>
  )
}
