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
 *  It fills its container, with vertically centred content and secondary actions at the inline end.
 *  The card incorporates all the features of BaseCard, including featured, disabled, and modified states.
 */
export const ListCard: FC<ListCardProps> = ({ text, icon, tooltip, secondaryText, ...rest }) => (
  <BaseCard
    classes={classes}
    actionsPosition="end"
    data-testid={`ActionCard-${text}`}
    bottomSection={
      secondaryText ? (
        <Text className={classes.secondaryText} data-testid={`ActionCard-${text}-Secondary-Section`}>
          {secondaryText}
        </Text>
      ) : undefined
    }
    {...rest}>
    <Group justify={"space-between"} align={"center"} wrap={"nowrap"}>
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
