import { Box, Paper } from "@mantine/core"
import classes from "./SideDrawer.module.css"
import React, { CSSProperties, FC, ReactNode } from "react"

type SideDrawerProps = {
  header: ReactNode
  content: ReactNode
  style: CSSProperties
}

/**
 * A side drawer component that can be used to display content in a side panel.
 *
 * @param header The header content of the side drawer.
 * @param content The main content of the side drawer.
 * @param style The style of the side drawer. Can be used to pass in the transition styles from the parent Transition component.
 * @see NotificationDrawer and AccountDrawer for examples.
 */
export const SideDrawer: FC<SideDrawerProps> = ({ header, content, style }) => (
  <Paper className={classes.sidePanel} style={style}>
    <Box h={65} p={"md"} px={"lg"} className={classes.header}>
      {header}
    </Box>
    {content}
  </Paper>
)
