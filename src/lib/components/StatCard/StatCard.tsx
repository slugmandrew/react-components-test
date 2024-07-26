import React, { FC } from "react"
import { Card, Group, Stack, Text, Title } from "@mantine/core"
import classes from "lib/components/StatCard/StatCard.module.css"
import { FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"

export type StatCardProps = {
  text: string
  icon?: FormpipeIcon
  action?: () => void
  secondaryText?: string
}

/**
 *  StatCard component that displays a statistic with an action.
 *  The primary action is called by clicking the card itself, which can also have an icon that appears in the top right.
 *  The secondary text is displayed below the main text.
 */
export const StatCard: FC<StatCardProps> = ({ text, icon, action, secondaryText }) => (
  <Card w={"22rem"} h={"8rem"} p={"md"} shadow={"xs"} radius={"sm"} className={classes.card} classNames={classes} onClick={action}>
    <Stack h="100%" justify={"space-between"}>
      <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
        <Title order={2} className={classes.title}>
          {text}
        </Title>
        {icon && <Icon size={"lg"} name={icon} />}
      </Group>
      <Text className={classes.secondaryText}>{secondaryText}</Text>
    </Stack>
  </Card>
)
