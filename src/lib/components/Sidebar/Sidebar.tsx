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
 */
export const Sidebar = <T,>({ items, activePath, LinkComponent, linkPropName }: SidebarProps<T>) => {
  const [expanded, setExpanded] = useGlobalStore((state) => [state.sidebarExpanded, state.setSidebarExpanded])
  const [popoverOpen, setPopoverOpen] = useState<string>()
  const theme = useMantineTheme()
  const isDesktop = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`)

  /** if there is a change in the active path, i.e. user has clicked a link, close the sidebar on mobile */
  useEffect(() => {
    if(!isDesktop) setExpanded(false)
  }, [activePath])

  return (
    <Paper w={expanded ? "100%" : 60} className={classes.paper}>
      <List style={{ overflow: "hidden" }}>
        <ScrollArea h={"100%"} scrollbars={"y"} scrollbarSize={expanded ? 10 : 5}>
          {items.map((navItem: FormpipeSidebarItem) => (
            <Fragment key={navItem.path}>
              <Popover
                opened={expanded ?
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
                  disabled={expanded || Boolean(navItem.subItems?.length)}
                  ml={"-30px"}
                >
                  <Popover.Target>
                    <LinkComponent {...{ [linkPropName]: navItem.path } as T} style={{ textDecoration: 'none' }}>
                      <ListItem
                        icon={<Flex justify={"center"}><Icon name={navItem.icon} /></Flex>}
                        onMouseEnter={() => setPopoverOpen(navItem.label)}
                        onMouseLeave={() => setPopoverOpen(undefined)}
                        classNames={{
                          item: classes.item,
                          itemLabel: classes.itemLabel,
                          itemIcon: classes.itemIcon,
                        }}
                        data-active={activePath === navItem.path || (!expanded && navItem.subItems?.some((item) => item.path === activePath))}
                        data-submenuheader={expanded && navItem.subItems?.some((item) => item.path === activePath)}
                        data-submenuhovered={popoverOpen === navItem.label}
                        data-testid={`${navItem.label}-menu-item`}
                      >
                        {expanded ? navItem.label : null}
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
              {expanded && navItem.subItems?.length &&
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
      {/** Expand/collapse toggle */}
      <Flex justify={"flex-end"} p={13} h={60} visibleFrom={"sm"}>
        <Tooltip label={`Show ${expanded ? "less" : "more"} information`} position={"right"}>
          <div>
            <ActionIcon
              icon={expanded ? "arrow-left-from-line" : "arrow-right-from-line"}
              onClick={() => setExpanded(!expanded)}
              variant="subtle"
            />
          </div>
        </Tooltip>
      </Flex>
    </Paper>
  )
}
