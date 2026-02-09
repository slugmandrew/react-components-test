import React, { FC, forwardRef, ReactNode } from "react"
import { FormpipeIconSize } from "../../../global/types"

export type IconStackProps = {
  size?: FormpipeIconSize
  children: ReactNode
}

/**
 * IconStack is a wrapper for FontAwesome's icon stacking feature.
 * It allows you to stack multiple icons on top of each other.
 *
 * @example
 *
 * ```tsx
 * <IconStack size={"lg"}>
 *   <Icon name={"folder"} />
 *   <Icon name={"user"} size={"xs"} transform={{ y: 2, size: 8 }} />
 * </IconStack>
 * ```
 *
 * @param size The size of the icon stack. Defaults to "md".
 * @param children The icons to stack.
 */
export const IconStack: FC<IconStackProps> = forwardRef<HTMLSpanElement, IconStackProps>(({ size = "md", children }, ref) => (
  <span className={`fa-${size}`} ref={ref}>
    <span className={`fa-layers fa-fw`}>{children}</span>
  </span>
))
