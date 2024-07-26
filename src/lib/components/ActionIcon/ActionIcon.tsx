import { FC } from "react"
import { ActionIcon as MantineActionIcon } from "@mantine/core"
import { FormpipeColor, FormpipeIcon, FormpipeSize, FormpipeVariant } from "global/types"
import { Icon } from "lib/components/Icon/Icon"
import classes from "./ActionIcon.module.css"

type ActionIconProps = {
  icon: FormpipeIcon
  onClick: () => void
  size?: FormpipeSize
  color?: FormpipeColor
  variant?: FormpipeVariant
}

/**
 * ActionIcon component to display an icon with an optional click handler.
 *
 * @param icon The icon to display
 * @param onClick The click handler
 * @param size The size of the icon. Defaults to "lg"
 * @param color The color of the icon. Defaults to "secondary"
 * @param variant The variant of the icon. Defaults to "outline"
 */
export const ActionIcon: FC<ActionIconProps> = ({ icon, onClick, size = "lg", color = "secondary", variant = "outline" }) => {
  return (
    <MantineActionIcon
      // Add a data-variant to use it in the CSS
      data-variant={variant}
      classNames={classes}
      variant={variant}
      size={size}
      color={color}
      onClick={onClick}>
      <Icon size={size} name={icon} />
    </MantineActionIcon>
  )
}
