import { AriaAttributes, FC } from "react"
import { ActionIcon as MantineActionIcon } from "@mantine/core"
import { FormpipeIcon, FormpipeSize, FormpipeVariant } from "global/types"
import { Icon } from "../Icon/Icon"
import classes from "./ActionIcon.module.css"

function biggerSize(size: FormpipeSize): FormpipeSize {
  return size === "xs" ? "sm" : size === "sm" ? "md" : size === "md" ? "lg" : "xl"
}

type ActionIconProps = AriaAttributes & {
  icon: FormpipeIcon
  onClick?: () => void
  size?: FormpipeSize
  matchFormSize?: boolean
  variant?: FormpipeVariant
  disabled?: boolean
}

/**
 * ActionIcon component to display an icon with an optional click handler.
 *
 * @param icon The icon to display
 * @param onClick The click handler
 * @param size The size of the icon. Defaults to "lg"
 * @param matchFormSize Whether the icon should match the size of a form element. Defaults to false
 * @param color The color of the icon. Defaults to "secondary"
 * @param variant The variant of the icon. Defaults to "outline"
 */
export const ActionIcon: FC<ActionIconProps> = ({ icon, onClick, size = "lg", matchFormSize, variant = "outline", disabled, ...rest }) => {
  return (
    <MantineActionIcon classNames={classes} variant={variant} size={matchFormSize ? `input-${size}` : size} onClick={onClick} disabled={disabled} {...rest}>
      <Icon size={"md"} name={icon} />
    </MantineActionIcon>
  )
}
