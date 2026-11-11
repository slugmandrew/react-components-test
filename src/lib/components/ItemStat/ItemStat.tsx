import { FC, ReactNode } from "react"
import { Text } from "@mantine/core"
import classes from "./ItemStat.module.css"
import { FormpipeIcon } from "../../../global/types"
import { IconGraphic } from "components/Icon/IconGraphic"

type ItemStatProps = {
  stat: string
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
  children: ReactNode
}

export const ItemStatGroup: FC<ItemStatGroupProps> = ({ icon, children }) => (
  <div className={classes.itemStatGroup}>
    <IconGraphic icon={icon} />
    <div className={classes.itemStatGroupChildren}>{children}</div>
  </div>
)
