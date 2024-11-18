import React, { AriaAttributes, forwardRef, ForwardRefExoticComponent, MouseEventHandler } from "react"
import { FormpipeIcon, FormpipeIconSize } from "../../../global/types"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

export type IconProps = AriaAttributes & {
  name: FormpipeIcon
  size?: FormpipeIconSize
  onClick?: MouseEventHandler<SVGSVGElement>
}

/**
 * Standard icon component that uses a FontAwesome icon from our subset. See icons.ts.
 *
 * @param name The name of the icon, which matches FontAwesome icon names
 * @param size The size of the icon. Defaults to "md"
 * @param onClick The function to call when the icon is clicked
 */
export const Icon: ForwardRefExoticComponent<IconProps> = forwardRef<SVGSVGElement, IconProps>(({ name, size = "md", onClick, ...rest }, ref) => {
  return <FontAwesomeIcon ref={ref} icon={["fasr", name]} size={size === "md" ? undefined : size} onClick={onClick} data-testid={`icon-${name}`} {...rest} />
})
