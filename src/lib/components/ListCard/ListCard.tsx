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
 *  It fills its container and organizes content using a vertical stack layout.
 *  The card incorporates all the features of BaseCard, including featured, disabled, and modified states.
 */
export const ListCard: FC<ListCardProps> = ({ text, icon, tooltip, secondaryText, ...rest }) => (
  <BaseCard
    classes={classes}
    data-testid={`ActionCard-${text}`}
    bottomSection={
      <Text className={classes.secondaryText} data-testid={`ActionCard-${text}-Secondary-Section`}>
        {secondaryText}
      </Text>
    }
    {...rest}>
    <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
      <Title order={4} className={classes.title}>
        {text}
      </Title>
      {icon && (
        <Tooltip label={tooltip} disabled={!tooltip}>
          <Icon name={icon} />
        </Tooltip>
      )}
    </Group>
  </BaseCard>
)
