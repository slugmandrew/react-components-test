import { FC } from "react"
import { Group, Popover, Stack, Text, UnstyledButton } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import classes from "./AppSwitcher.module.css"
import { Icon } from "../Icon/Icon"

const applicationMap = {
  portal: {
    name: "Portal",
    env_var: "VITE_LP_PORTAL_URL",
  },
  keep: {
    name: "Keep",
    env_var: "VITE_LP_KEEP_URL",
  },
  manage: {
    name: "Manage",
    env_var: "VITE_LP_MANAGE_URL",
  },
  design: {
    name: "Design",
    env_var: "VITE_LP_DESIGN_URL",
  },
} as const

/**
 * AppSwitcher renders a popover with the list of applications that form the complete Lasernet Platform.
 *
 * Each app has an environment variable and a name.
 * If the environment variable exists, we create an active link, otherwise, we create a disabled link.
 */
export const AppSwitcher: FC = () => (
  <Popover position="bottom" withArrow arrowSize={12} offset={9} shadow={"sm"}>
    <Popover.Target>
      <ActionIcon tooltip={"Applications"} aria-label={"Application Switcher"} variant={"subtle"} icon={"grid-round-2"} size={"lg"} />
    </Popover.Target>
    <Popover.Dropdown p={"sm"}>
      <Group gap={"sm"}>
        {Object.entries(applicationMap).map(([key, { name, env_var }]) => (
          <AppSwitcherLink key={key} appName={name} env_var={env_var} />
        ))}
      </Group>
    </Popover.Dropdown>
  </Popover>
)

/**
 * AppSwitcherLink renders a button for each application. If no URL is found, it renders a disabled button.
 */
const AppSwitcherLink = ({ appName, env_var }: { appName: string; env_var?: string }) => {
  // Get the value from the appropriate environment variable
  const url = import.meta.env[`${env_var}`] as string | undefined

  return (
    <UnstyledButton
      className={classes.switcherLink}
      key={appName}
      variant={"subtle"}
      p={"sm"}
      px={"md"}
      onClick={() => window.open(url)}
      disabled={!url}
      aria-label={`${appName} Link`}>
      <span className={classes.switcherIcon}>
        <Icon name={"arrow-up-right-from-square"} size={"sm"} />
      </span>
      <Stack align={"center"} gap={"xs"}>
        <img className={classes.switcherLogo} alt={appName} />
        <Text className={classes.switcherText}>{appName}</Text>
      </Stack>
    </UnstyledButton>
  )
}
