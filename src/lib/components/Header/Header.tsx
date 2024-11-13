import { ComponentType, ReactNode } from "react"
import { Group, Image, Title, Paper, Box } from "@mantine/core"
import FormpipeLogo from "../../../public/formpipe-symbol.svg"
import { HeaderMobilePopover } from "./HeaderMobilePopover"
import { HeaderBurgerButton } from "./HeaderBurgerButton"

/**
 * Header props
 * @param title - header title text to be displayed right of logo
 * @param LinkComponent - component to be used for logo link
 * @param linkPropName - "path" prop name of passed Link component (e.g. Next.js' Link uses "href")
 * @param logoLinkPath - route path that should be navigated to on logo click
 * @param rightSection - optional component to be rendered on the right hand side of the header
 * @param leftSection - optional component to be rendered on the left hand side of the header, right of logo & title
 */
export type HeaderProps<T> = {
  title: string
  LinkComponent: ComponentType<T>
  linkPropName: keyof T
  logoLinkPath: string
  rightSection?: ReactNode
  leftSection?: ReactNode
}

/**
 * Header component that is used as part of the App Layout
 *
 * Similar to Sidebar, a LinkComponent is passed to allow the header logo link to be used with any routing library. See
 * Sidebar for details.
 */
export const Header = <T,>({ title, LinkComponent, linkPropName, logoLinkPath, rightSection, leftSection }: HeaderProps<T>) => (
  <Paper h="100%" bg={"light-dark(var(--mantine-color-white), var(--mantine-color-dark-9))"}>
    <Group h="100%" px="md" justify={"space-between"} wrap={"nowrap"}>
      <Group gap={5} h={"100%"} wrap={"nowrap"}>
        <HeaderBurgerButton />
        <LinkComponent
          {...{ [linkPropName]: logoLinkPath } as T}
          style={{ textDecoration: "none", color: "light-dark(var(--mantine-color-gray-9), var(--mantine-color-gray-1))" }}>
          {/** Desktop */}
          <Group gap={3} wrap={"nowrap"} visibleFrom={"sm"} style={{ cursor: "pointer" }}>
            <Image p={"sm"} src={FormpipeLogo} h={50} fit={"contain"} />
            <Title order={4}>{title}</Title>
          </Group>
          {/** Mobile */}
          <Group gap={0} wrap={"nowrap"} hiddenFrom={"sm"} >
            <Image p={"sm"} src={FormpipeLogo} h={50} fit={"contain"} />
            <Title order={6}>{title}</Title>
          </Group>
        </LinkComponent>
        {leftSection &&
          <Box pl={20} visibleFrom={"md"}>
            {leftSection}
          </Box>
        }
      </Group>
      {rightSection &&
        <>
          <Box visibleFrom={"sm"}>
            {rightSection}
          </Box>
          <HeaderMobilePopover rightSection={rightSection} />
        </>
      }
    </Group>
  </Paper>
)
