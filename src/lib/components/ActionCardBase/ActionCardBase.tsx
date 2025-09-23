import React, { FC, ReactNode, useId } from "react"
import { BoxProps, Card, Group, Stack, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ActionCardBase.module.css"
import { kebabCase } from "utils/strings"

export type ActionCardBaseProps = {
  topSection: ReactNode
  bottomSection?: ReactNode
  onClick?: () => void
  featured?: boolean
  disabled?: boolean
  modified?: boolean
}

/**
 *  ActionCardBase TODO
 */
export const ActionCardBase: FC<ActionCardBaseProps & BoxProps> = ({
  topSection,
  bottomSection,
  onClick,
  featured = false,
  disabled = false,
  modified = false,
  ...rest
}) => {
  const clickable = !!onClick && !disabled

  return (
    <Card
      component={clickable ? "button" : "section"}
      type={clickable ? "button" : undefined}
      mod={{ clickable, modified, featured, disabled }}
      w={"22rem"}
      h={"8rem"}
      p={"md"}
      shadow={"xs"}
      radius={"sm"}
      classNames={classes}
      onClick={!disabled ? onClick : undefined}
      {...rest}>
      <Stack h="100%" justify={"space-between"} gap={"xs"}>
        <div className={classes.topSection}>{topSection}</div>
        <div className={classes.bottomSection}>{!disabled && bottomSection && bottomSection}</div>
      </Stack>
    </Card>
  )
}
