import React, { FC } from "react"
import { ActionIcon, Card, Group, Paper, Stack, Text, Title, Tooltip } from "@mantine/core"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { IconType, iconTypeLookup } from "global/Constants"
import classes from "./ActionCard.module.css"

type ActionCardProps = {
  text: string
  icon?: IconType
  action?: () => void
  secondaryText?: string
  secondaryIcon?: IconType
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
          {icon && <FontAwesomeIcon icon={iconTypeLookup(icon)}></FontAwesomeIcon>}
        </Group>
        {!disabled && (
          <Group className={classes.secondarySection} justify={"space-between"}>
            <Text className={classes.secondaryText}>{secondaryText}</Text>
            {secondaryIcon && (
              <Tooltip label={secondaryToolTip} disabled={!secondaryToolTip} position="top" withArrow>
                <FontAwesomeIcon
                  data-testid={"secondary-action"}
                  onClick={(e) => {
                    e.stopPropagation()
                    secondaryAction && secondaryAction()
                  }}
                  icon={iconTypeLookup(secondaryIcon)}
                />
              </Tooltip>
            )}
          </Group>
        )}
      </Stack>
    </Card>
  )
}
