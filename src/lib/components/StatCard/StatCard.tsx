import React, { FC, useId } from "react"
import { Card, Group, Stack, Text, Title } from "@mantine/core"
import classes from "./StatCard.module.css"
import { FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { kebabCase } from "../../../utils/strings"

export type StatCardProps = {
  text: string
  secondaryText?: string
  icon?: FormpipeIcon
  onClick?: () => void
  narrow?: boolean
}

/**
 *  StatCard component that displays a statistic with an action.
 *  The primary action is called by clicking the card itself, which can also have an icon that appears in the top right.
 *  The secondary text is displayed below the main text.
 */
export const StatCard: FC<StatCardProps> = ({ text, icon, onClick, secondaryText, narrow = false }) => {
  const isClickable = !!onClick
  const autoId = useId()

  // Assign unique ids for the label and value for accessibility
  const labelId = `stat-label-${kebabCase(secondaryText || "")}-${autoId}`
  const valueId = `stat-value-${kebabCase(text)}-${autoId}`

  return (
    <Card
      component={isClickable ? "button" : "section"}
      type={isClickable ? "button" : undefined}
      w={narrow ? "18rem" : "22rem"}
      h={"8rem"}
      p={"md"}
      shadow={"xs"}
      radius={"sm"}
      onClick={onClick}
      mod={{ clickable: isClickable }}
      aria-labelledby={`${labelId} ${valueId}`}
      className={classes.root}
      tabIndex={isClickable ? 0 : undefined}>
      <Stack h="100%" justify={"space-between"} aria-roledescription={onClick ? "button" : "region"}>
        <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
          <Title id={valueId} order={2} className={classes.title}>
            {text}
          </Title>
          {icon && <Icon size={"lg"} name={icon} />}
        </Group>
        <Text id={labelId} className={classes.secondaryText}>
          {secondaryText}
        </Text>
      </Stack>
    </Card>
  )
}
