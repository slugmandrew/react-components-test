import React, { FC, useId } from "react"
import { Card, Group, Stack, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ActionCard.module.css"
import { FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { ActionCardBase } from "lib/components/ActionCardBase/ActionCardBase"
import { kebabCase } from "utils/strings"

export type ActionCardProps = {
  text: string
  icon?: FormpipeIcon
  onClick?: () => void
  tooltip?: string
  secondaryText?: string
  secondaryIcon?: FormpipeIcon
  secondaryAction?: () => void
  secondaryToolTip?: string
  featured?: boolean
  disabled?: boolean
  modified?: boolean
}

/**
 *  ActionCard component with a primary and secondary action.
 *  The primary action is called by clicking the card itself, which can also have an icon that appears in the top right.
 *  The secondary action is a clickable icon that appears in the bottom right.
 *  The card can be disabled or featured.
 */
export const ActionCard: FC<ActionCardProps> = ({
  text,
  icon,
  onClick,
  tooltip,
  secondaryText,
  secondaryIcon,
  secondaryAction,
  secondaryToolTip,
  featured = false,
  disabled = false,
  modified = false,
}) => {
  const autoId = useId()
  // Assign unique ids for the label and value for accessibility
  const labelId = `action-label-${kebabCase(text)}-${autoId}`

  return (
    <ActionCardBase
      disabled={disabled}
      featured={featured}
      modified={modified}
      data-testid={`ActionCard-${text}`}
      aria-labelledby={labelId}
      onClick={!disabled ? onClick : undefined}
      topSection={
        <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
          <Title order={3} className={classes.title} id={labelId}>
            {text}
          </Title>
          {icon && (
            <Tooltip label={tooltip} disabled={!tooltip} withArrow>
              <Icon size={"lg"} name={icon} />
            </Tooltip>
          )}
        </Group>
      }
      bottomSection={
        <Group className={classes.secondarySection} justify={"space-between"} data-testid={`ActionCard-${text}-Secondary-Section`}>
          <Text className={classes.secondaryText}>{secondaryText}</Text>
          {secondaryIcon && (
            <Tooltip label={secondaryToolTip} disabled={!secondaryToolTip} position="top" withArrow>
              <Icon
                name={secondaryIcon}
                onClick={(e) => {
                  e.stopPropagation()
                  secondaryAction && secondaryAction()
                }}
              />
            </Tooltip>
          )}
        </Group>
      }
    />
  )
}
