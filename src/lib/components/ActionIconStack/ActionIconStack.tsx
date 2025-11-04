import { AriaAttributes, forwardRef, ForwardRefExoticComponent, ReactElement } from "react"
import { ActionIcon as MantineActionIcon, Tooltip } from "@mantine/core"
import { FormpipeIcon, FormpipeSize, FormpipeVariant } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { IconStack } from "../IconStack/IconStack"
import { Transform } from "@fortawesome/fontawesome-svg-core"

type ActionIconStackProps = AriaAttributes & {
  onClick?: () => void
  size?: FormpipeSize
  matchFormSize?: boolean
  variant?: FormpipeVariant
  disabled?: boolean
  tooltip?: string
  icons: IconStackProps[]
}

export type IconStackProps = {
  icon: FormpipeIcon
  size?: FormpipeSize
  transform?: Transform
}

/**
 * ActionIconStack component to display a stack of icons with an optional click handler.
 *
 * @param onClick The click handler
 * @param size The size of the icon. Defaults to "lg"
 * @param matchFormSize Whether the icon should match the size of a form element. Defaults to false
 * @param color The color of the icon. Defaults to "secondary"
 * @param variant The variant of the icon. Defaults to "outline"
 * @param disabled Whether the icon should be disabled. Defaults to false
 * @param tooltip The tooltip to display on hover
 * @param icons The icons to display in the stack
 */
export const ActionIconStack: ForwardRefExoticComponent<ActionIconStackProps> = forwardRef<HTMLButtonElement, ActionIconStackProps>(
  ({ onClick, size = "lg", matchFormSize, variant = "outline", disabled, tooltip, icons, ...rest }, ref) => {
    return (
      <Tooltip label={tooltip} disabled={!tooltip}>
        <MantineActionIcon ref={ref} variant={variant} size={matchFormSize ? `input-${size}` : size} onClick={onClick} disabled={disabled} {...rest}>
          <IconStack size={size}>
            {icons.map((icon, idx) => (
              <Icon key={idx} name={icon.icon} size={icon.size} transform={icon.transform || {}} />
            ))}
          </IconStack>
        </MantineActionIcon>
      </Tooltip>
    )
  },
)
