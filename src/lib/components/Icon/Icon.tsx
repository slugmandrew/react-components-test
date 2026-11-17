import React, { AriaAttributes, forwardRef, ForwardRefExoticComponent, KeyboardEventHandler, MouseEventHandler } from "react"
import { FormpipeIcon, FormpipeIconSize, IconTransform } from "../../../global/types"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

type IconBaseProps = AriaAttributes & {
  name: FormpipeIcon
  size?: FormpipeIconSize
  transform?: IconTransform
}

type InteractiveIconProps = IconBaseProps & {
  onClick: MouseEventHandler<SVGSVGElement>
  "aria-label": string
}

type DecorativeIconProps = IconBaseProps & {
  onClick?: never
}

export type IconProps = InteractiveIconProps | DecorativeIconProps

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
 * @param onClick The function to call when the icon is activated. Interactive icons require an aria-label; prefer ActionIcon for ordinary buttons.
 * @param transform The transform to apply to the icon. See FontAwesome docs for more info.
 */
export const Icon: ForwardRefExoticComponent<IconProps> = forwardRef<SVGSVGElement, IconProps>(({ name, size = "md", onClick, transform, ...rest }, ref) => {
  const onKeyDown: KeyboardEventHandler<SVGSVGElement> | undefined = onClick
    ? (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onClick(event as unknown as React.MouseEvent<SVGSVGElement>)
        }
      }
    : undefined

  return (
    <FontAwesomeIcon
      ref={ref}
      icon={["fasr", name]}
      size={size === "md" ? undefined : size}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      transform={transform}
      style={{ cursor: onClick ? "pointer" : undefined }}
      data-testid={`icon-${name}`}
      {...rest}
    />
  )
})
