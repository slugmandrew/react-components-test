import React, { FC, ReactNode } from "react"
import { Card, Group, Stack, Text, Title, Tooltip } from "@mantine/core"
import classes from "./ActionCardBase.module.css"

export type ActionCardBaseProps = {
  topSection: ReactNode
  bottomSection?: ReactNode
  action?: () => void
  featured?: boolean
  disabled?: boolean
  modified?: boolean
  narrow?: boolean
}

/**
 *  ActionCardBase TODO
 */
export const ActionCardBase: FC<ActionCardBaseProps> = ({
  topSection,
  bottomSection,
  action,
  featured = false,
  disabled = false,
  modified = false,
  narrow = false,
}) => (
  <Card
    mod={{ modified }}
    w={narrow ? "18rem" : "22rem"}
    h={"8rem"}
    p={"md"}
    shadow={"xs"}
    radius={"sm"}
    className={classes.card}
    classNames={{ root: disabled ? classes.disabled : featured ? classes.featured : classes.regular }}
    onClick={!disabled ? action : undefined}>
    <Stack h="100%" justify={"space-between"}>
      {topSection}
      {bottomSection && bottomSection}
    </Stack>
  </Card>
)
