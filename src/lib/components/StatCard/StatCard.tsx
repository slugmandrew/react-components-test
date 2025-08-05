import React, { FC } from "react"
import { Card, Group, Stack, Text, Title } from "@mantine/core"
import classes from "./StatCard.module.css"
import { FormpipeIcon } from "../../../global/types"
import { Icon } from "../Icon/Icon"

export type StatCardProps = {
  text: string
  icon?: FormpipeIcon
  onClick?: () => void
  secondaryText?: string
  narrow?: boolean
}

/**
 *  StatCard component that displays a statistic with an action.
 *  The primary action is called by clicking the card itself, which can also have an icon that appears in the top right.
 *  The secondary text is displayed below the main text.
 */
export const StatCard: FC<StatCardProps> = ({ text, icon, onClick, secondaryText, narrow = false }) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onClick && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault()
      onClick()
    }
  }

  const isClickable = !!onClick

  return (
    <Card
      component={isClickable ? "button" : "div"}
      type={isClickable ? "button" : undefined}
      w={narrow ? "18rem" : "22rem"}
      h={"8rem"}
      p={"md"}
      shadow={"xs"}
      radius={"sm"}
      onClick={onClick}
      data-clickable={isClickable}
      className={classes.root}>
      <Stack h="100%" justify={"space-between"} aria-roledescription={onClick ? "button" : "region"}>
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
}
