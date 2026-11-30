import { FC } from "react"
import { Group, Menu, Text } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { IconGraphic } from "../Icon/IconGraphic"
import { FormpipeMenuItem } from "../../../global/types"
import { useIsMobile } from "../../hooks/useIsMobile"
import clsx from "clsx"
import classes from "./SecondaryActions.module.css"

type SecondaryActionsProps = {
  items: FormpipeMenuItem[]
  className?: string
}

/**
 * Internal action group shared by cards and rows. Desktop actions are buttons; mobile uses a menu.
 * Clicks, including portalled menu items, do not propagate to the containing surface.
 * @param items - Available labeled icon actions; an empty list renders nothing. The caller handles visibility and permissions.
 * @param className - Optional caller styling, such as BaseCard's hover/focus visibility and placement.
 */
export const SecondaryActions: FC<SecondaryActionsProps> = ({ items, className }) => {
  const isMobile = useIsMobile()
  if (!items.length) return null
  return (
    <Group
      className={clsx(classes.actions, className)}
      role={"group"}
      gap={"sm"}
      wrap={"nowrap"}
      aria-label={"Card actions"}
      data-card-actions={""}
      data-mobile={isMobile || undefined}
      onClick={(event) => event.stopPropagation()}>
      {isMobile ? (
        <Menu shadow={"md"} position={"bottom-end"}>
          <Menu.Target>
            <ActionIcon icon={"ellipsis-vertical"} aria-label={"Secondary Actions"} variant={"subtle"} size={"md"} />
          </Menu.Target>
          <Menu.Dropdown>
            {items.map((item, index) => (
              <Menu.Item key={index} miw={150} leftSection={<IconGraphic icon={item.icon} />} onClick={item.onClick} p={"sm"}>
                <Text size={"sm"}>{item.label}</Text>
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      ) : (
        items.map(({ color = "petroleum", icon, label, onClick }, index) => (
          <ActionIcon
            key={index}
            data-testid={`CardAction-${label}`}
            icon={icon}
            aria-label={label}
            tooltip={label}
            size={"md"}
            variant={"transparent"}
            hoverColor={color}
            onClick={onClick}
          />
        ))
      )}
    </Group>
  )
}
