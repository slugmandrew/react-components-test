import { FC, ReactNode } from "react"
import { Burger, Group, Image, Title, Paper } from "@mantine/core"
import FormpipeLogo from "../../../public/formpipe-symbol.svg"

/**
 * Header props
 * @param opened - whether mobile menu is open
 * @param toggle - toggle the mobile menu
 * @param rightSection - component to be rendered on the right hand side of the header
 */
export type HeaderProps = {
  title: string
  opened: boolean
  toggle: () => void
  rightSection?: ReactNode
}

/**
 * Header component that is used as part of the App Shell
 */
export const Header: FC<HeaderProps> = ({ title, opened, toggle, rightSection }) => (
  <Paper h="100%" shadow="sm" bg={"light-dark(var(--mantine-color-white), var(--mantine-color-dark-9))"}>
    <Group h="100%" px="md" justify={"space-between"} wrap={"nowrap"}>
      <Group h={"100%"} wrap={"nowrap"}>
        <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
        <Image p={"sm"} src={FormpipeLogo} h={"100%"} fit={"contain"} />
        <Title order={4}>{title}</Title>
      </Group>
      {rightSection}
    </Group>
  </Paper>
)
