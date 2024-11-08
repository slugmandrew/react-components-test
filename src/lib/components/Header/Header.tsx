import { FC, ReactNode } from "react"
import { Group, Image, Title, Paper, Box } from "@mantine/core"
import FormpipeLogo from "../../../public/formpipe-symbol.svg"
import { HeaderMobilePopover } from "./HeaderMobilePopover"
import { HeaderBurgerButton } from "./HeaderBurgerButton"

/**
 * Header props
 * @param rightSection - component to be rendered on the right hand side of the header
 */
export type HeaderProps = {
  title: string
  rightSection?: ReactNode
}

/**
 * Header component that is used as part of the App Shell
 */
export const Header: FC<HeaderProps> = ({ title, rightSection }) => (
  <Paper h="100%" shadow="sm" bg={"light-dark(var(--mantine-color-white), var(--mantine-color-dark-9))"}>
    <Group h="100%" px="md" justify={"space-between"} wrap={"nowrap"}>
      <Group h={"100%"} wrap={"nowrap"}>
        <HeaderBurgerButton />
        {/** Desktop */}
        <Image p={"sm"} src={FormpipeLogo} h={"100%"} fit={"contain"} visibleFrom={"sm"} />
        <Title order={4} visibleFrom={"sm"}>{title}</Title>
        {/** Mobile */}
        <Group gap={5} wrap={"nowrap"}>
          <Image p={"sm"} src={FormpipeLogo} h={50} fit={"contain"} hiddenFrom={"sm"} />
          <Title order={6} hiddenFrom={"sm"}>{title}</Title>
        </Group>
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
