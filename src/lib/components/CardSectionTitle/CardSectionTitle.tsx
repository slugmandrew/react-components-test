import { FC, ReactNode } from "react"
import { Text } from "@mantine/core"
import classes from "./CardSectionTitle.module.css"
import { FormpipeColor } from "../../../global/types"

export type CardSectionTitleProps = {
  color?: FormpipeColor
  children: ReactNode
}

export const CardSectionTitle: FC<CardSectionTitleProps> = ({ children, color }) => {
  const titleColor = `var(--mantine-color-${color || "petroleum"}-text)`
  return (
    <Text className={classes.cardSectionTitle} style={{ "--card-title-color": titleColor }}>
      {children}
    </Text>
  )
}
