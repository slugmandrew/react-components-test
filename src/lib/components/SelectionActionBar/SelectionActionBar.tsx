import { useLayoutEffect, useRef, useState } from "react"
import { Menu, Tooltip, UnstyledButton } from "@mantine/core"
import type { FormpipeIcon } from "../../../global/types"
import type { IconProps } from "../Icon/Icon"
import { IconGraphic } from "../Icon/IconGraphic"
import { Icon } from "../Icon/Icon"
import { useIsMobile } from "../../hooks/useIsMobile"
import classes from "./SelectionActionBar.module.css"

export type SelectionAction = {
  /** Stable identity, also used to preserve focus when actions overflow. */
  id: string
  label: string
  icon: FormpipeIcon | IconProps[]
  onClick: () => void
  disabled?: boolean
  disabledReason?: string
  destructive?: boolean
}

export type SelectionActionBarProps = {
  selectedCount: number
  selectionLabel?: string
  onClear: () => void
  actions: SelectionAction[]
  clearLabel?: string
  moreLabel?: string
  ariaLabel?: string
}

/** Contextual actions with no positioning of their own. Render in PageHeader.titleSection; labels automatically yield to icons when space is limited. */
export function SelectionActionBar(props: SelectionActionBarProps) {
  if (props.selectedCount <= 0) return null
  return <VisibleSelectionActionBar {...props} />
}

function VisibleSelectionActionBar({
  selectedCount,
  selectionLabel = `${selectedCount} selected`,
  onClear,
  actions,
  clearLabel = "Clear selection",
  moreLabel = "More actions",
  ariaLabel = "Selection actions",
}: SelectionActionBarProps) {
  const mobile = useIsMobile()
  const [labelsHidden, setLabelsHidden] = useState(false)
  const compact = mobile || labelsHidden
  const containerRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const moreRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  const [visibleCount, setVisibleCount] = useState(actions.length)
  const [menuOpened, setMenuOpened] = useState(false)

  useLayoutEffect(() => {
    const container = containerRef.current
    const root = rootRef.current
    const measure = measureRef.current
    if (!container || !root || !measure) return
    const update = () => {
      if (mobile) {
        setVisibleCount(actions.length)
        return
      }
      const style = getComputedStyle(root)
      const gap = parseFloat(getComputedStyle(measure).gap) || 0
      const clear = measure.children[0].getBoundingClientRect().width
      const label = measure.children[1].getBoundingClientRect().width
      const actionRow = measure.children[2]
      const actionGap = parseFloat(getComputedStyle(actionRow).gap) || 0
      const widths = Array.from(actionRow.children, (child) => child.getBoundingClientRect().width)
      const available =
        container.clientWidth -
        parseFloat(style.borderLeftWidth) -
        parseFloat(style.borderRightWidth) -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        clear -
        label -
        2 * gap
      const totalWidth = (values: number[]) => values.reduce((sum, width) => sum + width, 0) + Math.max(0, values.length - 1) * actionGap
      const hideLabels = totalWidth(widths) > available + 1
      setLabelsHidden(hideLabels)
      const renderedWidths = hideLabels ? widths.map(() => clear) : widths
      let count = widths.length
      if (totalWidth(renderedWidths) > available + 1) {
        // Reserve a full-size target for the overflow menu.
        let used = clear
        count = 0
        for (const width of renderedWidths) {
          if (used + actionGap + width > available + 1) break
          used += actionGap + width
          count++
        }
      }
      const focused = root.ownerDocument.activeElement
      const focusedAction = focused instanceof HTMLElement ? focused.dataset.selectionAction : undefined
      if (root.contains(focused) && focusedAction && !actions.slice(0, count).some((action) => action.id === focusedAction)) restoreFocus.current = true
      setVisibleCount((previous) => (previous === count ? previous : count))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    observer.observe(root)
    observer.observe(measure)
    // Font loading and header compaction can change the measured action widths.
    for (const child of measure.children) observer.observe(child)
    return () => observer.disconnect()
  }, [actions, mobile, selectionLabel])

  useLayoutEffect(() => {
    if (restoreFocus.current) {
      moreRef.current?.focus()
      restoreFocus.current = false
    }
    if (visibleCount >= actions.length) setMenuOpened(false)
  }, [visibleCount, actions.length])

  const overflow = actions.slice(visibleCount)
  const glyph = (action: SelectionAction, showLabel = !compact) => (
    <>
      <IconGraphic icon={action.icon} />
      {showLabel && <span className={classes.actionLabel}>{action.label}</span>}
    </>
  )

  return (
    <div ref={containerRef} className={classes.container}>
      <div
        ref={rootRef}
        className={classes.root}
        data-selection-action-bar=""
        data-compact={compact || undefined}
        data-mobile={mobile || undefined}
        role="group"
        aria-label={ariaLabel}>
        {/* Always measure full labels against the container, independent of the visible mode. */}
        <div ref={measureRef} className={`${classes.row} ${classes.measure}`} aria-hidden="true" inert>
          <span className={classes.iconButton} />
          <span className={classes.label}>{selectionLabel}</span>
          <div className={classes.actions}>
            {actions.map((action) => (
              <span key={action.id} className={classes.action}>
                {glyph(action, true)}
              </span>
            ))}
          </div>
        </div>
        <div className={classes.row} data-compact={compact || undefined}>
          <Tooltip label={clearLabel} events={{ hover: true, focus: true, touch: false }}>
            <UnstyledButton type="button" className={classes.iconButton} aria-label={clearLabel} onClick={onClear}>
              <Icon name="xmark" />
            </UnstyledButton>
          </Tooltip>
          <span className={classes.label} role="status" aria-live="polite" title={selectionLabel}>
            {selectionLabel}
          </span>
          <div className={classes.actions}>
            {actions.slice(0, visibleCount).map((action) => (
              <Tooltip
                key={action.id}
                label={action.disabled && action.disabledReason ? action.disabledReason : action.label}
                disabled={!compact && !(action.disabled && action.disabledReason)}
                events={{ hover: true, focus: true, touch: false }}>
                <UnstyledButton
                  type="button"
                  className={classes.action}
                  data-selection-action={action.id}
                  data-destructive={action.destructive || undefined}
                  data-disabled={action.disabled || undefined}
                  aria-label={action.label}
                  aria-disabled={action.disabled || undefined}
                  onClick={action.disabled ? undefined : action.onClick}>
                  {glyph(action)}
                </UnstyledButton>
              </Tooltip>
            ))}
            {overflow.length > 0 && (
              <Menu opened={menuOpened} onChange={setMenuOpened} position="bottom-end" withinPortal>
                <Menu.Target>
                  <UnstyledButton ref={moreRef} type="button" className={classes.iconButton} aria-label={moreLabel}>
                    <Icon name="ellipsis" />
                  </UnstyledButton>
                </Menu.Target>
                <Menu.Dropdown>
                  {overflow.map((action) => (
                    <Menu.Item
                      key={action.id}
                      leftSection={<IconGraphic icon={action.icon} />}
                      color={action.destructive ? "red" : undefined}
                      aria-disabled={action.disabled || undefined}
                      data-disabled={action.disabled || undefined}
                      closeMenuOnClick={!action.disabled}
                      onClick={action.disabled ? undefined : action.onClick}>
                      <span>{action.label}</span>
                      {action.disabled && action.disabledReason && <span className={classes.reason}>{action.disabledReason}</span>}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
