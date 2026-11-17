import { FC, useEffect, useState } from "react"
import { Anchor, Group, Popover, Stack, Text } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import classes from "./AppSwitcher.module.css"
import { Icon } from "../Icon/Icon"

export const applicationMap = {
  portal: {
    name: "Portal",
    env_var: "VITE_LP_PORTAL_URL",
    disabled: false,
  },
  keep: {
    name: "Keep",
    env_var: "VITE_LP_KEEP_URL",
    disabled: false,
  },
  manage: {
    name: "Manage",
    env_var: "VITE_LP_MANAGE_URL",
    disabled: false,
  },
  design: {
    name: "Design",
    env_var: "VITE_LP_DESIGN_URL",
    disabled: true,
  },
} as const

type AppName = (typeof applicationMap)[keyof typeof applicationMap]["name"]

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

type Link = {
  name: string
  url: string
  disabled?: boolean
}

type AppSwitcherConfig = {
  links: Link[]
}

function isAppSwitcherConfig(data: unknown): data is AppSwitcherConfig {
  const config = data as AppSwitcherConfig
  return config.links !== undefined && config.links[0].url !== undefined
}

/**
 * AppSwitcher renders a popover with the list of applications that form the complete Lasernet Platform.
 *
 * Each app has an environment variable and a name.
 * If the environment variable exists, we create an active link, otherwise, we create a disabled link.
 */
export const AppSwitcher: FC<{ currentApp?: AppName }> = ({ currentApp }) => {
  return (
    <Popover position="bottom" withArrow arrowSize={12} offset={9} shadow={"sm"}>
      <Popover.Target>
        <ActionIcon tooltip={"Applications"} aria-label={"Application Switcher"} variant={"subtle"} icon={"grid-round-2"} size={"lg"} />
      </Popover.Target>
      <Popover.Dropdown p={"sm"}>
        <AppSwitcherEntries currentApp={currentApp} />
      </Popover.Dropdown>
    </Popover>
  )
}

const AppSwitcherEntries: FC<{ currentApp?: AppName }> = ({ currentApp }) => {
  const [links, setLinks] = useState<Link[]>(
    Object.values(applicationMap).map((o) => ({
      name: o.name,
      url: (import.meta.env[o.env_var] as string | undefined) ?? "",
      disabled: o.disabled,
    })),
  )

  useEffect(() => {
    const apps = Object.values(applicationMap)

    fetch("/switcher_config.json")
      .then((res) => {
        console.debug("Got some success response")
        return res.json()
      })
      .then((resJson) => {
        if (isAppSwitcherConfig(resJson)) {
          const validLinks = resJson.links.filter((link) => {
            //If the app link has a name and url specified and matches one of the allowed app names (Keep, Manage etc)
            return link.name && link.url && apps.some((app) => app.name == link.name)
          })
          setLinks(validLinks)
        } else if (isAppSwitcherUrls(resJson)) {
          console.debug("Content is valid, loading URLs", resJson)
          setLinks(
            apps.map((o) => ({
              name: o.name,
              url: (resJson[o.env_var] as string | undefined) ?? (import.meta.env[o.env_var] as string | undefined) ?? "",
              disabled: o.disabled,
            })),
          )
        } else console.debug("Config.json content was invalid", resJson)
      })
      .catch(() => {
        console.debug("Could not find or read switcher_config.json, use default URLs")
      })
  }, [])

  const linksToShow = links.filter((link) => link.name !== currentApp)

  return (
    <Group gap={"sm"}>
      {linksToShow.length > 0 ? (
        linksToShow.map((link, linkIndex) => <AppSwitcherLink key={`${link.name}_${linkIndex}`} {...link} />)
      ) : (
        <div>No other applications available</div>
      )}
    </Group>
  )
}

/**
 * AppSwitcherLink renders a native link for each available application and exposes unavailable applications as disabled links.
 */
const AppSwitcherLink = ({ name, url, disabled }: { name: string; url: string; disabled?: boolean }) => {
  const unavailable = disabled || !url

  return (
    <Anchor
      className={classes.switcherLink}
      key={name}
      href={unavailable ? undefined : url}
      target={unavailable ? undefined : "_blank"}
      rel={unavailable ? undefined : "noopener noreferrer"}
      role={unavailable ? "link" : undefined}
      variant={"subtle"}
      p={"sm"}
      px={"md"}
      data-disabled={unavailable || undefined}
      aria-disabled={unavailable || undefined}
      aria-label={`${name} application`}
      underline={"never"}>
      <span className={classes.switcherIcon}>
        <Icon name={"arrow-up-right-from-square"} size={"sm"} />
      </span>
      <Stack align={"center"} gap={"xs"}>
        <img className={classes.switcherLogo} alt={name} />
        <Text className={classes.switcherText}>{name}</Text>
      </Stack>
    </Anchor>
  )
}
