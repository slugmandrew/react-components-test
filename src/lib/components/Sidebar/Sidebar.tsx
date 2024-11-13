"use client"

import { ComponentType, Fragment, useEffect, useState } from "react"
import {
  ScrollArea,
  Paper,
  List,
  ListItem,
  Collapse,
  Flex,
  Popover,
  Text,
  useMantineTheme,
  Tooltip,
} from "@mantine/core"
import { useMediaQuery } from "@mantine/hooks"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Icon } from "../Icon/Icon"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { useDesktopSidebarExpandedStorage } from "../../hooks/useDesktopSidebarExpandedStorage"
import { FormpipeSidebarItem } from "../../../global/types"
import classes from './Sidebar.module.css'

/**
 * Sidebar props
 * @prop items - List of menu and submenu items (nav links) to be rendered
 * @prop activePath - Currently active path used for active link indication styling
 * @prop LinkComponent - Generic link component type used, i.e. Next.js' "Link", React Router's "Link", etc
 * @prop linkPropName - Name of the prop that is used as the pathname for passed LinkComponent, i.e. "href", "to", etc
 */
export type SidebarProps<T> = {
  items: FormpipeSidebarItem[]
  activePath: string
  LinkComponent: ComponentType<T>
  linkPropName: keyof T
}

/**
 * Generic Sidebar component used for displaying side navigation links. Sidebar can either be
 * collapsed or expanded, with sub menu behaviour changing between popover menu or sub menu list, respectively.
 *
 * Props are a set of custom arguments to enable the Sidebar to be used with any routing library. The sidebar
 * must be typed to coincide with the router "Link" component used (e.g. Next.js' "Link"), along with
 * being passed the link component itself and the name of the "path" prop of the passed LinkComponent (i.e. React
 * Router's Link uses "to", whereas Next.js' "Link" component uses "href").
 *
 * The nav items are passed as an array of type "FormpipeSidebarItem", and include all information for each sidebar
 * link to be rendered, including any sub menu links (*currently limited to only one level of sub menu items*). The
 * active path string is also passed, allowing for the currently active link to be styled accordingly.
 *
 * Two expansion mechanisms are used, one for desktop, that saves the users' expansion preference in local storage,
 * and one for mobile, that uses a global store to control the expansion state. By design, the sidebar will
 * automatically close on mobile when a link is clicked, whereas desktop will remain in its current state.
 */
export const Sidebar = <T,>({ items, activePath, LinkComponent, linkPropName }: SidebarProps<T>) => {
  const [mobileSidebarExpanded, setMobileSidebarExpanded] = useGlobalStore((state) => [state.sidebarExpanded, state.setSidebarExpanded])
  const [desktopSidebarExpanded, setDesktopSidebarExpanded] = useDesktopSidebarExpandedStorage()
  const [popoverOpen, setPopoverOpen] = useState<string>()
  const theme = useMantineTheme()
  const isDesktop = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`)

  /** if there is a change in the active path, i.e. user has clicked a link, close the sidebar on mobile */
  useEffect(() => {
    if(!isDesktop) setMobileSidebarExpanded(false)
  }, [activePath])

  return (
    <Paper w={mobileSidebarExpanded || desktopSidebarExpanded ? "100%" : 60} className={classes.paper}>
      <List style={{ overflow: "hidden" }}>
        <ScrollArea h={"100%"} scrollbars={"y"} scrollbarSize={mobileSidebarExpanded || desktopSidebarExpanded ? 10 : 5}>
          {items.map((navItem: FormpipeSidebarItem) => (
            <Fragment key={navItem.path}>
              <Popover
                opened={desktopSidebarExpanded ?
                popoverOpen === navItem.label &&
                Boolean(navItem.subItems?.length) &&
                activePath !== navItem.path &&
                !navItem.subItems?.some((item) => item.path === activePath) :
                popoverOpen === navItem.label}
              position={"right-start"}
              >
                {/** Popover targets for each menu list item */}
                <Tooltip
                  label={navItem.label}
                  position={"right"}
                  disabled={desktopSidebarExpanded || Boolean(navItem.subItems?.length)}
                  ml={"-30px"}
                >
                  <Popover.Target>
                    <LinkComponent {...{ [linkPropName]: navItem.path ?? navItem.subItems?.[0].path} as T} style={{ textDecoration: 'none' }}>
                      <ListItem
                        icon={<Flex justify={"center"}><Icon name={navItem.icon} /></Flex>}
                        onMouseEnter={() => setPopoverOpen(navItem.label)}
                        onMouseLeave={() => setPopoverOpen(undefined)}
                        classNames={{
                          item: classes.item,
                          itemLabel: classes.itemLabel,
                          itemIcon: classes.itemIcon,
                        }}
                        data-active={activePath === navItem.path || (!desktopSidebarExpanded && !mobileSidebarExpanded && navItem.subItems?.some((item) => item.path === activePath))}
                        data-submenuheader={desktopSidebarExpanded && navItem.subItems?.some((item) => item.path === activePath)}
                        data-submenuhovered={popoverOpen === navItem.label}
                        data-testid={`${navItem.label}-menu-item`}
                      >
                        {desktopSidebarExpanded || mobileSidebarExpanded ? navItem.label : null}
                      </ListItem>
                    </LinkComponent>
                  </Popover.Target>
                </Tooltip>
                {/** Popover sub menu list items for respective menu item, only rendered on desktop */}
                {navItem.subItems?.length &&
                  <Popover.Dropdown
                    onMouseEnter={() => setPopoverOpen(navItem.label)}
                    onMouseLeave={() => setPopoverOpen(undefined)}
                    visibleFrom={"sm"}
                    p={"0 0 10px 0"}
                    mt={"10px"}
                    ml={"-32px"}
                    data-testid={`${navItem.label}-popover-menu-dropdown`}
                  >
                    <Text size={"sm"} fw={700} pt={10} px={20}>{navItem.label}</Text>
                    {navItem.subItems?.length &&
                      <List pt={5}>
                        {navItem.subItems?.map((subItem) =>
                          <LinkComponent
                            key={subItem.path}
                            {...{ [linkPropName]: subItem.path } as T}
                          >
                            <ListItem
                              icon={<Flex justify={"center"}><Icon name={subItem.icon} size={"sm"}/></Flex>}
                              onClick={() => setPopoverOpen(undefined)}
                              classNames={{
                                item: classes.popoverItem,
                                itemLabel: classes.subItemLabel,
                                itemIcon: classes.popoverItemIcon,
                              }}
                              data-testid={`${subItem.label}-popover-menu-item`}
                            >
                              {subItem.label}
                            </ListItem>
                          </LinkComponent>
                        )}
                      </List>
                    }
                  </Popover.Dropdown>
                }
              </Popover>
              {/** Submenu list items, only rendered when sidebar is expanded */}
              {(desktopSidebarExpanded || mobileSidebarExpanded) && navItem.subItems?.length &&
                <Collapse
                  in={activePath === navItem.path || navItem.subItems.some((item) => item.path === activePath)}
                  className={classes.subMenu}
                >
                  {navItem.subItems.map((subItem) =>
                    <LinkComponent
                      key={subItem.path}
                      {...{ [linkPropName]: subItem.path } as T}
                      style={{ textDecoration: 'none' }}
                    >
                      <ListItem
                        icon={<Flex justify={"center"}><Icon name={subItem.icon} size={"sm"}/></Flex>}
                        classNames={{
                          item: classes.subMenuItem,
                          itemLabel: classes.itemLabel,
                          itemIcon: classes.itemIcon,
                        }}
                        data-active={subItem.path === activePath}
                        data-testid={`${subItem.label}-sub-menu-item`}
                      >
                        {subItem.label}
                      </ListItem>
                    </LinkComponent>
                  )}
                </Collapse>
              }
            </Fragment>
          ))}
        </ScrollArea>
      </List>
      {/** Expand/collapse toggle, only rendered on desktop */}
      <Flex justify={"flex-end"} p={13} h={60} visibleFrom={"sm"}>
        <Tooltip label={`Show ${desktopSidebarExpanded ? "less" : "more"} information`} position={"right"}>
          <div>
            <ActionIcon
              icon={desktopSidebarExpanded ? "arrow-left-from-line" : "arrow-right-from-line"}
              onClick={() => setDesktopSidebarExpanded(!desktopSidebarExpanded)}
              variant="subtle"
            />
          </div>
        </Tooltip>
      </Flex>
    </Paper>
  )
}
