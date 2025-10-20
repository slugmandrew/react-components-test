import React, { AriaAttributes, FC, forwardRef, ForwardRefExoticComponent, MouseEventHandler, ReactNode } from "react"
import { FormpipeIcon, FormpipeIconSize } from "../../../global/types"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { Transform } from "@fortawesome/fontawesome-svg-core"

export type IconProps = AriaAttributes & {
  name: FormpipeIcon
  size?: FormpipeIconSize
  onClick?: MouseEventHandler<SVGSVGElement>
  transform?: Transform
}

/**
 * Standard icon component that uses a FontAwesome icon from our subset. See icons.ts.
 *
 * @example
 *
 * ```tsx
 * <Icon name={"lock-keyhole"} size={"lg"} onClick={() => console.log("clicked")} />
 * ```
 *
 * @param name The name of the icon, which matches FontAwesome icon names
 * @param size The size of the icon. Defaults to "md"
 * @param onClick The function to call when the icon is clicked
 * @param transform The transform to apply to the icon. See FontAwesome docs for more info.
 */
export const Icon: ForwardRefExoticComponent<IconProps> = forwardRef<SVGSVGElement, IconProps>(({ name, size = "md", onClick, ...rest }, ref) => (
  <FontAwesomeIcon
    ref={ref}
    icon={["fasr", name]}
    size={size === "md" ? undefined : size}
    onClick={onClick}
    style={{ cursor: onClick ? "pointer" : undefined }}
    data-testid={`icon-${name}`}
    {...rest}
  />
))
