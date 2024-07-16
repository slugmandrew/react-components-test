import { Card as MantineCard } from "@mantine/core"
import { FC, ReactNode } from "react"
import classes from "./Card.module.css"
import { FormpipeLength, FormpipeSpacing } from "global/types"

type CardProps = {
  padding?: FormpipeSpacing
  width?: FormpipeLength
  minWidth?: FormpipeLength
  maxWidth?: FormpipeLength
  height?: FormpipeLength
  minHeight?: FormpipeLength
  maxHeight?: FormpipeLength
  children: ReactNode
}

/**
 * Card component with set shadow and border radius. Padding can be controlled as well as height, width, and min and max values.
 */
const Card: FC<CardProps> = ({ padding = "md", height, minHeight, maxHeight, width, minWidth, maxWidth, children }) => {
  return (
    <MantineCard
      shadow={"xs"}
      radius={"sm"}
      padding={padding}
      h={height}
      mih={minHeight}
      mah={maxHeight}
      w={width}
      miw={minWidth}
      maw={maxWidth}
      className={classes.card}>
      {children}
    </MantineCard>
  )
}

export default Card
