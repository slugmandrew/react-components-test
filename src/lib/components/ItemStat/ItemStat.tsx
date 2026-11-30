import { FC, ReactNode } from "react"
import { Box, Text } from "@mantine/core"
import classes from "./ItemStat.module.css"
import { FormpipeIcon, FormpipeLength } from "../../../global/types"
import { IconGraphic } from "../Icon/IconGraphic"

type ItemStatProps = {
  stat: string | number // Also allow string in case we want percentages, etc.
  label: string
}

export const ItemStat: FC<ItemStatProps> = ({ stat, label }) => (
  <Text className={classes.itemStat}>
    <Text span className={classes.stat}>
      {stat}
    </Text>
    {` ${label}`}
  </Text>
)

type ItemStatGroupProps = {
  icon: FormpipeIcon
  minWidth?: FormpipeLength
  children: ReactNode
}

export const ItemStatGroup: FC<ItemStatGroupProps> = ({ icon, minWidth, children }) => (
  <Box className={classes.itemStatGroup} miw={minWidth}>
    <IconGraphic icon={icon} />
    <div className={classes.itemStatGroupChildren}>{children}</div>
  </Box>
)
