import { AriaAttributes, FC } from "react"
import { ActionIcon as MantineActionIcon } from "@mantine/core"
import { FormpipeIcon, FormpipeSize, FormpipeVariant } from "global/types"
import { Icon } from "../Icon/Icon"
import classes from "./ActionIcon.module.css"

type ActionIconProps = AriaAttributes & {
  icon: FormpipeIcon
  onClick: () => void
  size?: FormpipeSize
  variant?: FormpipeVariant
  disabled?: boolean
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
export const ActionIcon: FC<ActionIconProps> = ({ icon, onClick, size = "lg", variant = "outline", disabled, ...rest }) => {
  return (
    <MantineActionIcon classNames={classes} variant={variant} size={size} onClick={onClick} disabled={disabled} {...rest}>
      <Icon size={size} name={icon} />
    </MantineActionIcon>
  )
}
