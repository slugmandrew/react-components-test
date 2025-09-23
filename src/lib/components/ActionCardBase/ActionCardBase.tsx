import React, { FC, ReactNode, useId } from "react"
import { BoxProps, Card, Group, Stack, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ActionCardBase.module.css"
import { kebabCase } from "utils/strings"

export type ActionCardBaseProps = {
  topSection: ReactNode
  bottomSection?: ReactNode
  onClick?: () => void
  featured?: boolean
  disabled?: boolean
  modified?: boolean
}

/**
 *  ActionCardBase is a base component for any card that can be clicked to perform an action.
 *  It is used as the base for ActionCard and other similar components, and can also be used directly in projects
 *  to provide common functionality and a consistent look and feel.
 *
 *  @param topSection The content to display in the top section of the card. This is typically the main content of the card.
 *  @param bottomSection Optional. The content to display in the bottom section of the card. This is typically secondary information or actions.
 *  @param onClick Optional. The function to call when the card is clicked. If not provided, the card will not be clickable. Also changes the card to use a button element for accessibility.
 *  @param featured Optional. If true, the card will be styled as a featured card.
 *  @param disabled Optional. If true, the card will be styled as disabled and will not be clickable.
 *  @param modified Optional. If true, the card will be styled to indicate it has been modified.
 *  @param rest Any other props to pass to the underlying Card component from Mantine.
 *
 *  @example
 *  <ActionCardBase
 *    topSection={<Title order={3}>Card Title</Title>}
 *    bottomSection={<Text>Card Description</Text>}
 *    onClick={() => console.log("Card clicked")}
 *  />
 *
 *  @see ActionCard
 *  @see InfoCard
 */
export const ActionCardBase: FC<ActionCardBaseProps & BoxProps> = ({
  topSection,
  bottomSection,
  onClick,
  featured = false,
  disabled = false,
  modified = false,
  ...rest
}) => {
  const clickable = !!onClick && !disabled

  return (
    <Card
      component={clickable ? "button" : "section"}
      type={clickable ? "button" : undefined}
      mod={{ clickable, modified, featured, disabled }}
      w={"22rem"}
      h={"8rem"}
      p={"md"}
      shadow={"xs"}
      radius={"sm"}
      classNames={classes}
      onClick={!disabled ? onClick : undefined}
      {...rest}>
      <Stack h="100%" justify={"space-between"} gap={"xs"}>
        <div className={classes.topSection}>{topSection}</div>
        <div className={classes.bottomSection}>{!disabled && bottomSection && bottomSection}</div>
      </Stack>
    </Card>
  )
}
