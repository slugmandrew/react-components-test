import React, { forwardRef, ReactNode, useState } from "react"
import { ActionIcon, BoxProps, Card, Menu, Text } from "@mantine/core"
import baseClasses from "./CardBase.module.css"
import cx from "clsx"
import { Icon } from "../../Icon/Icon"
import { FormpipeMenuItem } from "../../../../global/types"

type ClassMap = Record<string, string | undefined>

export function mergeClassMaps(...maps: ClassMap[]): ClassMap {
  const merged: ClassMap = {}
  for (const map of maps) {
    for (const key of Object.keys(map)) {
      merged[key] = cx(merged[key], map[key])
    }
  }
  return merged
}

export type CommonCardBaseProps = {
  onClick?: () => void
  featured?: boolean
  disabled?: boolean
  modified?: boolean
  secondaryActions?: FormpipeMenuItem[]
}

export type CardBaseProps = CommonCardBaseProps &
  BoxProps & {
    classes?: CSSModuleClasses
    children: ReactNode
  }

/**
 * CardBase is designed to be extended by other card components, providing a consistent foundation.
 * It integrates various features at the base level, such as featured, disabled, modified, and a kebab menu.
 * To ensure accessibility, it uses a button element when clickable and a section element when not.
 * The kebab menu is conditionally rendered based on the presence of secondary actions and the card's state.
 *
 * @param onClick Optional. The function to call when the card is clicked. If not provided, the card will not be clickable. Also changes the card to use a button element for accessibility.
 * @param featured Optional. If true, the card will be styled as a featured (purple) card.
 * @param disabled Optional. If true, the card will be styled as disabled and will not be clickable.
 * @param modified Optional. If true, the card will be styled to indicate it has been modified.
 * @param classes - Custom CSS classes to override default styles
 * @param children - The content of the card
 * @param secondaryActions - The actions that go in the kebab menu
 * @param rest - Other BoxProps to pass to the Card component
 *
 * @see ActionCardBase
 * @see UserCard
 */
export const CardBase = forwardRef<HTMLButtonElement, CardBaseProps>(
  ({ onClick, featured = false, disabled = false, modified = false, classes, children, secondaryActions, ...rest }, ref) => {
    const clickable = !!onClick && !disabled
    const [opened, setOpened] = useState(false)

    return (
      <Card
        ref={ref}
        // only set type when it's actually a button
        component={clickable ? "button" : "section"}
        type={clickable ? "button" : undefined}
        mod={{ clickable, modified, featured, disabled }}
        classNames={mergeClassMaps(baseClasses, classes || {})}
        onClick={!disabled ? onClick : undefined}
        {...rest}>
        {children}
        {/* Kebab Menu */}
        {!(disabled || featured) && secondaryActions && (
          <Menu shadow="md" width={200} position={"bottom-start"} opened={opened} onChange={setOpened}>
            <Menu.Target>
              <ActionIcon
                aria-label={"Secondary Actions"}
                variant={"default"}
                className={baseClasses.hoverIcon}
                tabIndex={0}
                onClick={(event) => {
                  event.stopPropagation()
                  setOpened(!opened)
                }}>
                <Icon name={"ellipsis-vertical"} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              {secondaryActions.map((item, index) => (
                <Menu.Item
                  key={index}
                  leftSection={<Icon name={item.icon} />}
                  onClick={(event) => {
                    event.stopPropagation()
                    item.onClick()
                  }}
                  p={"sm"}>
                  <Text size={"sm"} px={"sm"}>
                    {item.label}
                  </Text>
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        )}
      </Card>
    )
  },
)
