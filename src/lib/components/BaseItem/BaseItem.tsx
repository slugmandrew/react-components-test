import { AriaAttributes, forwardRef, ReactNode, useId } from "react"
import { BoxProps, Card, Indicator } from "@mantine/core"
import baseClasses from "./BaseItem.module.css"
import { mergeClassMaps } from "../../utils/css"
import { FormpipeColor } from "../../../global/types"

export type BaseItemProps = {
  type: "card" | "item"
  onClick?: () => void
  disabled?: boolean
  active?: boolean
  modified?: boolean
  actions?: ReactNode
  accentColor?: FormpipeColor
} & BoxProps &
  AriaAttributes & {
    classes?: CSSModuleClasses
    children: ReactNode
  }

/**
 * Shared interactive item foundation. Items with a primary action remain native buttons when disabled.
 * Additional BoxProps and ARIA attributes can be passed in.
 * Additional CSS module classes can be merged with the base classes.
 *
 * @param type - Whether this is a card or item.
 * @param onClick - Primary card action. Omit for a display-only card; disabled cards never invoke it.
 * @param featured - Use the featured appearance and hide secondary actions. Defaults to false.
 * @param disabled - Disable the primary action, and use disabled styling. Defaults to false.
 * @param modified - Shows a green dot and adds “Unsaved changes” to the accessible description. Defaults to false.
 * @param active - Apply active/selected styling. Defaults to false.
 * @param classes - Additional Mantine style classes merged with the base card classes.
 * @param actions - Secondary controls rendered alongside the primary content, in keyboard navigation order.
 * @param children - Main content; keep interactive controls outside the primary button when onClick is provided.
 */
export const BaseItem = forwardRef<HTMLButtonElement, BaseItemProps>(
  ({ type = "card", onClick, disabled = false, modified = false, active = false, accentColor = "petroleum", actions, children, classes, ...rest }, ref) => {
    const modifiedId = useId()
    const describedBy = [rest["aria-describedby"], modified && modifiedId].filter(Boolean).join(" ") || undefined
    const actionable = !!onClick
    const clickable = actionable && !disabled

    const separateButton = actionable && !!actions
    const rootButton = actionable && !separateButton
    // Keep caller-supplied action semantics on the focusable element.
    const entries = Object.entries(rest)
    const buttonAria = separateButton ? Object.fromEntries(entries.filter(([key]) => key.startsWith("aria-"))) : {}
    const surfaceProps = separateButton ? Object.fromEntries(entries.filter(([key]) => !key.startsWith("aria-"))) : rest

    return (
      <Card
        ref={separateButton ? undefined : ref}
        component={rootButton ? "button" : "section"}
        type={rootButton ? "button" : undefined}
        disabled={rootButton ? disabled : undefined}
        classNames={mergeClassMaps(baseClasses, classes || {})}
        mod={{ clickable, modified, active, disabled, type, "with-actions": !!actions }}
        onClick={rootButton && !disabled ? onClick : undefined}
        style={{
          "--card-accent-edge": `var(--mantine-color-${accentColor}-filled)`,
          "--card-accent-color": `light-dark(var(--mantine-color-${accentColor}-1), var(--mantine-color-${accentColor}-8))`,
        }}
        {...surfaceProps}
        aria-describedby={separateButton ? undefined : describedBy}>
        {separateButton ? (
          <button
            type={"button"}
            className={baseClasses.primaryContent}
            data-card-primary-action={""}
            ref={ref}
            disabled={disabled}
            onClick={onClick}
            {...buttonAria}
            aria-describedby={describedBy}>
            {children}
          </button>
        ) : (
          children
        )}
        {actions}
        {modified && (
          <Indicator className={baseClasses.modifiedIndicator} size={8} color={"green"} position={"middle-center"} aria-hidden={true}>
            <span hidden id={modifiedId}>
              Unsaved changes
            </span>
          </Indicator>
        )}
      </Card>
    )
  },
)
