import { AriaAttributes, forwardRef } from "react"
import { ActionIcon as MantineActionIcon, Tooltip } from "@mantine/core"
import { FormpipeIcon, FormpipeSize, FormpipeVariant } from "../../../global/types"
import type { IconProps } from "../Icon/Icon"
import { IconGraphic } from "../Icon/IconGraphic"
import classes from "./ActionIcon.module.css"

export type ActionIconProps = AriaAttributes & {
  icon: FormpipeIcon | IconProps[]
  onClick?: () => void
  size?: FormpipeSize
  matchFormSize?: boolean
  variant?: FormpipeVariant
  disabled?: boolean
  tooltip?: string
}

/**
 * ActionIcon component to display an icon with an optional click handler.
 *
 * @param icon The icon name or array of icon layers to display
 * @param onClick The click handler
 * @param size The size of the icon. Defaults to "lg"
 * @param matchFormSize Whether the icon should match the size of a form element. Defaults to false
 * @param color The color of the icon. Defaults to "secondary"
 * @param variant The variant of the icon. Defaults to "outline"
 * @param disabled Whether the icon should be disabled. Defaults to false
 * @param tooltip The tooltip to display on hover
 */
export const ActionIcon = forwardRef<HTMLButtonElement, ActionIconProps>(
  ({ icon, onClick, size = "lg", matchFormSize, variant = "outline", disabled, tooltip, ...rest }, ref) => {
    return (
      <Tooltip label={tooltip} disabled={!tooltip}>
        <MantineActionIcon
          classNames={classes}
          ref={ref}
          variant={variant}
          size={matchFormSize ? `input-${size}` : size}
          onClick={onClick}
          disabled={disabled}
          {...rest}>
          <IconGraphic icon={icon} />
        </MantineActionIcon>
      </Tooltip>
    )
  },
)
