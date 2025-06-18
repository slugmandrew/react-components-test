"use client"

import { FC, useEffect, useState } from "react"
import { Anchor, Group, Popover, Stack, Text, UnstyledButton } from "@mantine/core"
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

type AppSwitcherUrls = {
  VITE_LP_PORTAL_URL?: string
  VITE_LP_KEEP_URL?: string
  VITE_LP_MANAGE_URL?: string
  VITE_LP_DESIGN_URL?: string
}

function isAppSwitcherUrls(data: unknown): data is AppSwitcherUrls {
  const urls = data as AppSwitcherUrls
  return (
    urls.VITE_LP_PORTAL_URL !== undefined ||
    urls.VITE_LP_KEEP_URL !== undefined ||
    urls.VITE_LP_MANAGE_URL !== undefined ||
    urls.VITE_LP_DESIGN_URL !== undefined
  )
}

/**
 * AppSwitcher renders a popover with the list of applications that form the complete Lasernet Platform.
 *
 * Each app has an environment variable and a name.
 * If the environment variable exists, we create an active link, otherwise, we create a disabled link.
 */
export const AppSwitcher: FC = () => {
  return (
    <Popover position="bottom" withArrow arrowSize={12} offset={9} shadow={"sm"}>
      <Popover.Target>
        <ActionIcon tooltip={"Applications"} aria-label={"Application Switcher"} variant={"subtle"} icon={"grid-round-2"} size={"lg"} />
      </Popover.Target>
      <Popover.Dropdown p={"sm"}>
        <AppSwitcherEntries />
      </Popover.Dropdown>
    </Popover>
  )
}

const AppSwitcherEntries: FC = () => {
  const [urls, setUrls] = useState<AppSwitcherUrls>({})

  useEffect(() => {
    fetch("/switcher_config.json")
      .then((res) => {
        console.debug("Got some success response")
        return res.json()
      })
      .then((resJson) => {
        if (isAppSwitcherUrls(resJson)) {
          console.debug("Content is valid, loading URLs", resJson)
          setUrls(resJson)
        } else console.debug("Config.json content was invalid", resJson)
      })
      .catch(() => {
        console.debug("Could not find or read switcher_config.json, use default URLs")
      })
  }, [])

  return (
    <Group gap={"sm"}>
      {Object.entries(applicationMap).map(([key, { name, env_var }]) => (
        <AppSwitcherLink key={key} appName={name} env_var={env_var} configUrls={urls} />
      ))}
    </Group>
  )
}

/**
 * AppSwitcherLink renders a button for each application. If no URL is found, it renders a disabled button.
 */
const AppSwitcherLink = ({
  appName,
  env_var,
  configUrls,
}: {
  appName: string
  env_var?: (typeof applicationMap)[keyof typeof applicationMap]["env_var"]
  configUrls?: AppSwitcherUrls
}) => {
  // Get the value from the appropriate environment variable
  const envUrl = import.meta.env[`${env_var}`] as string | undefined

  const url = configUrls && env_var ? configUrls[env_var] ?? envUrl : envUrl

  return (
    <Anchor
      className={classes.switcherLink}
      key={appName}
      variant={"subtle"}
      p={"sm"}
      px={"md"}
      onClick={() => window.open(url)}
      aria-label={`${appName} Link`}
      underline={"never"}>
      <span className={classes.switcherIcon}>
        <Icon name={"arrow-up-right-from-square"} size={"sm"} />
      </span>
      <Stack align={"center"} gap={"xs"}>
        <img className={classes.switcherLogo} alt={appName} />
        <Text className={classes.switcherText}>{appName}</Text>
      </Stack>
    </Anchor>
  )
}
