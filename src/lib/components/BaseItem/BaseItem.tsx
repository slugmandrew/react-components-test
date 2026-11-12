import { AriaAttributes, forwardRef, ReactNode } from "react"
import { BoxProps, Card } from "@mantine/core"
import baseClasses from "./BaseItem.module.css"
import { mergeClassMaps } from "../../utils/css"
import { FormpipeColor } from "../../../global/types"

export type BaseItemProps = {
  type: "card" | "item"
  onClick?: () => void
  disabled?: boolean
  active?: boolean
  modified?: boolean
  accentColor?: FormpipeColor
} & BoxProps &
  AriaAttributes & {
    classes?: CSSModuleClasses
    children: ReactNode
  }

/**
 * Shared interactive item foundation. The primary content is a native button when clickable.
 * Additional BoxProps and ARIA attributes can be passed in.
 * Additional CSS module classes can be merged with the base classes.
 *
 * @param type - Whether this is a card or item.
 * @param onClick - Primary card action. Omit for a display-only card; disabled cards never invoke it.
 * @param featured - Use the featured appearance and hide secondary actions. Defaults to false.
 * @param disabled - Disable the primary action, and use disabled styling. Defaults to false.
 * @param modified - Apply modified styling independently of selection. Defaults to false.
 * @param active - Apply active/selected styling. Defaults to false.
 * @param classes - Additional Mantine style classes merged with the base card classes.
 * @param children - Main content; keep interactive controls outside the primary button when onClick is provided.
 */
export const BaseItem = forwardRef<HTMLButtonElement, BaseItemProps>(
  ({ type = "card", onClick, disabled = false, modified = false, active = false, accentColor, children, classes, ...rest }, ref) => {
    const clickable = !!onClick && !disabled

    // Use a different component depending on whether the item is clickable
    const component = clickable ? "button" : "section"

    return (
      <Card
        ref={ref}
        component={component}
        classNames={mergeClassMaps(baseClasses, classes || {})}
        mod={{ clickable, modified, active, disabled, type }}
        onClick={!disabled ? onClick : undefined}
        style={{
          // "--card-hover-bg": `light-dark(var(--mantine-color-${accentColor || "petroleum"}-0), var(--mantine-color-${accentColor || "petroleum"}-9)`,
          "--card-accent-color": `light-dark(var(--mantine-color-${accentColor || "petroleum"}-1), var(--mantine-color-${accentColor || "petroleum"}-8)`,
        }}
        {...rest}>
        {children}
      </Card>
    )
  },
)
