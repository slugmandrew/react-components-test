import React, { FC, useId } from "react"
import { Group, Text, Tooltip, Title } from "@mantine/core"
import classes from "./ActionCard.module.css"
import { FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { CommonCardProps } from "../BaseCard/BaseCard"
import { BaseActionCard } from "../BaseActionCard/BaseActionCard"
import { kebabCase } from "../../../utils/strings"

export type ActionCardProps = CommonCardProps & {
  text: string
  icon?: FormpipeIcon
  tooltip?: string
  secondaryText?: string
}

/**
 * ActionCard component with a primary action and list of secondary actions.
 * The primary action is called by clicking the card itself, which can also have an icon that appears in the top right.
 * Secondary actions share the bottom row with the secondary text; mobile uses a menu.
 * The card incorporates all the features of BaseCard, including featured, disabled, and modified states.
 *
 * @param text - Primary heading and accessible card label.
 * @param icon - Optional decorative icon displayed at the top right.
 * @param tooltip - Tooltip for the decorative icon; only applies when icon is provided.
 * @param secondaryText - Optional supporting text shown beside the secondary actions.
 */
export const ActionCard: FC<ActionCardProps> = ({ text, icon, tooltip, secondaryText, ...rest }) => {
  const autoId = useId()
  // Assign unique ids for the label and value for accessibility
  const labelId = `action-label-${kebabCase(text)}-${autoId}`

  return (
    <BaseActionCard
      data-testid={`ActionCard-${text}`}
      aria-labelledby={labelId}
      {...rest}
      topSection={
        <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
          <Title order={3} component={"span"} className={classes.title} id={labelId}>
            {text}
          </Title>
          {icon && (
            <Tooltip label={tooltip} disabled={!tooltip}>
              <Icon name={icon} />
            </Tooltip>
          )}
        </Group>
      }
      bottomSection={
        <Group justify={"space-between"} data-testid={`ActionCard-${text}-Secondary-Section`} wrap={"nowrap"}>
          <Text className={classes.secondaryText}>{secondaryText}</Text>
        </Group>
      }
    />
  )
}
