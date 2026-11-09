import { AriaAttributes, forwardRef } from "react"
import { ActionIcon as MantineActionIcon, Tooltip } from "@mantine/core"
import { FormpipeIcon, FormpipeSize, FormpipeVariant } from "../../../global/types"
import { IconProps } from "../Icon/Icon"
import { IconGraphic } from "../Icon/IconGraphic"
import classes from "./ActionIcon.module.css"

export type ActionIconProps = Omit<AriaAttributes, "aria-label"> & {
  icon: FormpipeIcon | IconProps[]
  ariaLabel: string
  onClick?: () => void
  size?: FormpipeSize
  matchFormSize?: boolean
  variant?: FormpipeVariant
  disabled?: boolean
  tooltip?: string
}

/**
 * Icon-only button with optional stacked artwork and a tooltip.
 * The forwarded ref targets its native button. Supply an accessible name using ARIA props.
 *
 * @param icon - Single icon name or ordered icon layers rendered as a stack.
 * @param onClick - Invoked when the enabled button is clicked.
 * @param size - Icon button size. Defaults to lg.
 * @param matchFormSize - Match the height of a form input at the chosen size. Defaults to false.
 * @param variant - Visual button variant. Defaults to outline.
 * @param disabled - Prevent interaction using the native disabled state. Defaults to false.
 * @param tooltip - Optional hover tooltip; provide aria-label separately for an accessible name.
 */
export const ActionIcon = forwardRef<HTMLButtonElement, ActionIconProps>(
  ({ icon, onClick, size = "lg", matchFormSize, variant = "outline", disabled, tooltip, ariaLabel, ...rest }, ref) => {
    return (
      <Tooltip label={tooltip} disabled={!tooltip}>
        <MantineActionIcon
          classNames={classes}
          ref={ref}
          variant={variant}
          size={matchFormSize ? `input-${size}` : size}
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          {...rest}>
          <IconGraphic icon={icon} />
        </MantineActionIcon>
      </Tooltip>
    )
  },
)
