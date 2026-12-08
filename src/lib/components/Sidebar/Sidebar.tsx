import { ComponentType, Dispatch, FC, SetStateAction, useCallback, useEffect, useId, useRef, useState } from "react"
import { ActionIcon, Collapse, Group, Menu, NavLink, ScrollArea, Text, Tooltip } from "@mantine/core"
import { Icon } from "../Icon/Icon"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { useShallow } from "zustand/react/shallow"
import { useDesktopSidebarExpandedStorage } from "../../hooks/useDesktopSidebarExpandedStorage"
import { FormpipeSidebarItem } from "../../../global/types"
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll"
import { useIsMobile } from "../../hooks/useIsMobile"
import classes from "./Sidebar.module.css"

export type SidebarProps<T> = {
  items: FormpipeSidebarItem[]
  activePath: string
  LinkComponent: ComponentType<T>
  linkPropName: keyof T
  bottomLinkItem?: FormpipeSidebarItem
}

// Preserve support for applications that prepend a base path, without matching partial segments.
function matchesPath(activePath: string, path?: string, descendants = false): boolean {
  if (!path) return false
  const current = activePath.split(/[?#]/)[0].replace(/\/$/, "") || "/"
  const target = path.replace(/\/$/, "") || "/"
  return current === target || (target !== "/" && (current.endsWith(target) || (descendants && current.includes(`${target}/`))))
}

const linkClasses = { root: classes.item, body: classes.linkBody, section: classes.linkSection }

const ItemIcon: FC<{ item: FormpipeSidebarItem }> = ({ item }) => {
  return (
    <span className={classes.icon} aria-hidden="true">
      {item.icon ? <Icon name={item.icon} /> : <span className={classes.initial}>{item.label.slice(0, 1)}</span>}
    </span>
  )
}

type SidebarItemProps<T> = Pick<SidebarProps<T>, "activePath" | "LinkComponent" | "linkPropName"> & {
  item: FormpipeSidebarItem
  expanded: boolean
  onNavigate: () => void
  activeItemId: string | null
  setActiveItemId: Dispatch<SetStateAction<string | null>>
  footer?: boolean
}

function SidebarItem<T>({ item, expanded, activePath, LinkComponent, linkPropName, onNavigate, activeItemId, setActiveItemId, footer }: SidebarItemProps<T>) {
  const children = footer ? undefined : item.subItems
  const hasChildren = Boolean(children?.length)
  const destination = item.path ?? children?.[0]?.path
  const isLink = Boolean(destination)
  const current = matchesPath(activePath, item.path, footer)
  const childActive = children?.some((child) => matchesPath(activePath, child.path, true)) ?? false
  const [opened, setOpened] = useState(current || childActive)
  const childrenId = useId()
  const itemActive = activeItemId === childrenId
  const highlighted = expanded ? (activeItemId ? itemActive : current || childActive) : current || childActive || (hasChildren && itemActive)
  // A delayed close from the previous item must not clear the newly active one.
  const setItemActive = useCallback(
    (value: boolean) => setActiveItemId((active) => (value ? childrenId : active === childrenId ? null : active)),
    [childrenId, setActiveItemId],
  )
  const linkRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const focusMenuOnOpen = useRef(false)

  useEffect(() => {
    if (!itemActive) focusMenuOnOpen.current = false
  }, [itemActive])

  const focusFirstMenuItem = () => {
    menuRef.current?.querySelector<HTMLElement>("[data-menu-item]:not([data-disabled])")?.focus()
    focusMenuOnOpen.current = false
  }

  useEffect(() => {
    if (current || childActive) setOpened(true)
    setItemActive(false)
  }, [activePath, current, childActive, expanded, setItemActive])

  const link = (
    <NavLink
      ref={(element: HTMLAnchorElement | HTMLButtonElement | null) => {
        linkRef.current = element
      }}
      classNames={linkClasses}
      label={item.label}
      leftSection={<ItemIcon item={item} />}
      rightSection={
        expanded && hasChildren ? (
          <span className={classes.chevron} data-opened={opened || undefined} aria-hidden="true">
            <Icon name="angle-right" />
          </span>
        ) : undefined
      }
      active={highlighted}
      aria-current={current && isLink ? "page" : undefined}
      aria-label={item.label}
      data-collapsed={!expanded || undefined}
      data-testid={`${item.label}-${footer ? "bottom-link-item" : "menu-item"}`}
      component={isLink ? "a" : "button"}
      type={isLink ? undefined : "button"}
      disabled={!item.path && !hasChildren}
      aria-expanded={expanded && hasChildren ? opened : undefined}
      aria-controls={expanded && hasChildren ? childrenId : undefined}
      onMouseEnter={() => {
        if (!expanded) setActiveItemId(childrenId)
      }}
      onFocus={() => {
        if (!expanded) setActiveItemId((active) => (active === childrenId ? active : null))
      }}
      onClick={() => {
        if (expanded && hasChildren) {
          setOpened((value) => !value)
          setItemActive(!opened)
        }
        if (isLink) onNavigate()
      }}
      onKeyDown={(event) => {
        if (event.key === " " && item.path && !hasChildren) {
          event.preventDefault()
          event.currentTarget.click()
          return
        }
        if (!hasChildren) return
        if (expanded) {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft" || event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            const nextOpened = event.key === "Enter" || event.key === " " ? !opened : event.key === "ArrowRight"
            setOpened(nextOpened)
            setItemActive(nextOpened)
          }
        } else if (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          if (itemActive) focusFirstMenuItem()
          else {
            focusMenuOnOpen.current = true
            setItemActive(true)
          }
        }
      }}
      renderRoot={isLink ? (props) => <LinkComponent {...({ [linkPropName]: destination } as T)} {...props} /> : undefined}
    />
  )

  if (!expanded && hasChildren) {
    return (
      <div
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setItemActive(false)
        }}>
        <Menu
          opened={itemActive}
          onChange={setItemActive}
          trigger="click-hover"
          openDelay={0}
          position="right-start"
          shadow="md"
          // Keep DOM order for Tab; fixed positioning lets the panel escape the scroll container.
          floatingStrategy="fixed"
          withinPortal={false}
          trapFocus={false}
          returnFocus={false}
          menuItemTabIndex={itemActive ? 0 : -1}
          loop={false}
          withInitialFocusPlaceholder={false}
          classNames={{ dropdown: classes.panel, item: classes.menuItem }}>
          <Menu.Target>{link}</Menu.Target>
          {/* Preserve normal enter/leave transitions, but unmount a replaced panel immediately. */}
          {(activeItemId === null || itemActive) && (
            <Menu.Dropdown
              ref={(element) => {
                menuRef.current = element
                if (element && focusMenuOnOpen.current) focusFirstMenuItem()
              }}
              inert={!itemActive}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault()
                  event.stopPropagation()
                  linkRef.current?.focus()
                  setItemActive(false)
                }
              }}
              data-testid={`${item.label}-popover-menu-dropdown`}>
              <Menu.Label>{item.label}</Menu.Label>
              {children?.map((child) => (
                <Menu.Item
                  key={child.path ?? child.label}
                  miw={150}
                  p="sm"
                  mt={"xs"}
                  leftSection={
                    child.icon ? (
                      <Group w={16} align="center" justify="center">
                        <Icon name={child.icon} />
                      </Group>
                    ) : undefined
                  }
                  data-active={matchesPath(activePath, child.path, true) || undefined}
                  aria-current={matchesPath(activePath, child.path) ? "page" : undefined}
                  data-testid={`${child.label}-popover-menu-item`}
                  disabled={!child.path}
                  onClick={onNavigate}
                  onKeyDown={(event) => {
                    if (event.key === " ") {
                      event.preventDefault()
                      event.currentTarget.click()
                    }
                  }}
                  renderRoot={child.path ? (props) => <LinkComponent {...({ [linkPropName]: child.path } as T)} {...props} /> : undefined}>
                  <Text size="sm" px="sm">
                    {child.label}
                  </Text>
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          )}
        </Menu>
      </div>
    )
  }

  return (
    <div className={classes.branch}>
      <Tooltip label={item.label} position="right" disabled={expanded}>
        {link}
      </Tooltip>
      {expanded && hasChildren && (
        <Collapse expanded={opened} inert={!opened}>
          <div
            className={classes.children}
            id={childrenId}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault()
                event.stopPropagation()
                setOpened(false)
                linkRef.current?.focus()
              }
            }}>
            {children?.map((child) => (
              <NavLink
                key={child.path ?? child.label}
                classNames={linkClasses}
                label={child.label}
                leftSection={child.icon ? <ItemIcon item={child} /> : undefined}
                active={matchesPath(activePath, child.path, true)}
                aria-current={matchesPath(activePath, child.path) ? "page" : undefined}
                data-testid={`${child.label}-sub-menu-item`}
                tabIndex={opened ? undefined : -1}
                disabled={!child.path}
                onClick={onNavigate}
                onKeyDown={(event) => {
                  if (event.key === " ") {
                    event.preventDefault()
                    event.currentTarget.click()
                  }
                }}
                renderRoot={child.path ? (props) => <LinkComponent {...({ [linkPropName]: child.path } as T)} {...props} /> : undefined}
              />
            ))}
          </div>
        </Collapse>
      )}
    </div>
  )
}

/**
 * Router-agnostic navigation with a persisted desktop rail preference and a mobile drawer.
 * Collapsed groups expose hover/keyboard menus; expanded groups use inline sub-navigation.
 * Collapsed menus fade on entry/exit; switching rail buttons immediately removes the previous panel.
 * Navigation closes the mobile drawer. The supplied link component owns routing.
 *
 * @param items - Sections navigate to their own path, or to their first sub-item when no path is provided.
 * @param activePath - Current route used to highlight matching sections and descendants.
 * @param LinkComponent - Router link component that accepts the destination prop and standard anchor props.
 * @param linkPropName - Destination prop name on LinkComponent, for example href or to.
 * @param bottomLinkItem - Fixed footer link; subItems are ignored here.
 */
export const Sidebar = <T,>({ items, activePath, LinkComponent, linkPropName, bottomLinkItem }: SidebarProps<T>) => {
  const [mobileExpanded, setMobileExpanded] = useGlobalStore(useShallow((state) => [state.sidebarExpanded, state.setSidebarExpanded]))
  const [desktopExpanded, setDesktopExpanded] = useDesktopSidebarExpandedStorage()
  const [activeItemId, setActiveItemId] = useState<string | null>(null)
  const isMobile = useIsMobile()
  const expanded = desktopExpanded || mobileExpanded
  useLockBodyScroll(mobileExpanded)

  useEffect(() => setMobileExpanded(false), [activePath, isMobile, setMobileExpanded])

  const itemProps = { activePath, LinkComponent, linkPropName, expanded, activeItemId, setActiveItemId, onNavigate: () => setMobileExpanded(false) }

  return (
    <div className={classes.root} data-expanded={expanded || undefined} data-testid="navigation-menu">
      <ScrollArea className={classes.scrollArea} scrollbars="y" offsetScrollbars="y">
        <div className={classes.items}>
          {items.map((item) => (
            <SidebarItem key={item.path ?? item.label} item={item} {...itemProps} />
          ))}
        </div>
      </ScrollArea>
      <div className={classes.footer}>
        {bottomLinkItem && <SidebarItem item={bottomLinkItem} footer {...itemProps} />}
        <Tooltip label={desktopExpanded ? "Collapse sidebar" : "Expand sidebar"} position="right">
          <ActionIcon
            className={classes.toggle}
            variant="subtle"
            aria-label={desktopExpanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={desktopExpanded}
            onMouseEnter={() => setActiveItemId(null)}
            onFocus={() => setActiveItemId(null)}
            onClick={() => setDesktopExpanded((value) => !value)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " " ? setActiveItemId(null) : undefined)}>
            <Icon name={desktopExpanded ? "arrow-left-from-line" : "arrow-right-from-line"} />
          </ActionIcon>
        </Tooltip>
      </div>
    </div>
  )
}
