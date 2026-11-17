import React, { FC } from "react"
import { Group, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ListCard.module.css"
import { BaseCard, CommonCardProps } from "../BaseCard/BaseCard"
import { FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"

export type ListCardProps = CommonCardProps & {
  text: string
  icon?: FormpipeIcon
  tooltip?: string
  secondaryText?: string
}

/**
 *  ListCard component extends BaseCard to display primary text, an optional icon, and secondary text.
 *  It fills its container, with the primary icon at the top right and secondary actions at the bottom right.
 *  The card incorporates all the features of BaseCard, including featured, disabled, and modified states.
 *
 * @param text - Primary heading and accessible card label.
 * @param icon - Optional decorative icon displayed at the top right.
 * @param tooltip - Tooltip for the decorative icon; only applies when icon is provided.
 * @param secondaryText - Optional supporting text shown beside the secondary actions.
 * @param modified - Optional boolean to indicate if the card is in a modified state.
 */
export const ListCard: FC<ListCardProps> = ({ text, icon, tooltip, secondaryText, modified, ...rest }) => (
  <BaseCard
    classes={classes}
    data-testid={`ActionCard-${text}`}
    modified={modified}
    bottomSection={
      secondaryText ? (
        <Text className={classes.secondaryText} data-testid={`ActionCard-${text}-Secondary-Section`}>
          {secondaryText}
        </Text>
      ) : undefined
    }
    {...rest}>
    <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
      <Title order={4} component={"span"} className={classes.title}>
        {text}
      </Title>
      <Group>
        {modified && (
          <Tooltip label={`${text} has unsaved changes`}>
            <Icon name={"circle-info"} />
          </Tooltip>
        )}
        {icon && (
          <Tooltip label={tooltip} disabled={!tooltip}>
            <Icon name={icon} />
          </Tooltip>
        )}
      </Group>
    </Group>
  </BaseCard>
)
