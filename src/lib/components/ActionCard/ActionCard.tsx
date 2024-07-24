import React, { FC } from "react"
import { Card, Group, Stack, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ActionCard.module.css"
import { FormpipeIcon } from "global/types"
import Icon from "lib/components/Icon/Icon"

type ActionCardProps = {
  text: string
  icon?: FormpipeIcon
  action?: () => void
  secondaryText?: string
  secondaryIcon?: FormpipeIcon
  secondaryAction?: () => void
  secondaryToolTip?: string
  featured?: boolean
  disabled?: boolean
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
  action,
  secondaryText,
  secondaryIcon,
  secondaryAction,
  secondaryToolTip,
  featured = false,
  disabled = false,
}) => {
  return (
    <Card
      w={"22rem"}
      h={"8rem"}
      p={"md"}
      shadow={"xs"}
      radius={"sm"}
      className={classes.card}
      classNames={{
        root: disabled ? classes.disabled : featured ? classes.featured : classes.regular,
      }}
      onClick={!disabled ? action : undefined}>
      <Stack h="100%" justify={"space-between"}>
        <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
          <Title order={3} className={classes.title}>
            {text}
          </Title>
          {icon && <Icon name={icon} />}
        </Group>
        {!disabled && (
          <Group className={classes.secondarySection} justify={"space-between"}>
            <Text className={classes.secondaryText}>{secondaryText}</Text>
            {secondaryIcon && (
              <Tooltip label={secondaryToolTip} disabled={!secondaryToolTip} position="top" withArrow>
                <span
                  data-testid={"secondary-action"}
                  onClick={(e) => {
                    e.stopPropagation()
                    secondaryAction && secondaryAction()
                  }}>
                  <Icon name={secondaryIcon} />
                </span>
              </Tooltip>
            )}
          </Group>
        )}
      </Stack>
    </Card>
  )
}
