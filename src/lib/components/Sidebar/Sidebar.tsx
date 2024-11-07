"use client"

import { ComponentType, FC, useState } from "react"
import { Affix, ScrollArea, Paper, List, ListItem, Collapse, Flex, Popover, Text } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Icon } from "../Icon/Icon"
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
 * AppLayout Sidebar component that uses Mantine Affix for pre-defined positioning. Sidebar can either be
 * collapsed or expanded, with sub menu behaviour changing between popover menu or sub menu list, respectively.
 *
 * Props are a set of custom arguments to enable the Sidebar to be used with any routing library. The sidebar
 * must be typed to coincide with the router "Link" component used (i.e. Next.js' "Link"), along with
 * being passed the link component itself and the name of the "path" prop of the passed LinkComponent (i.e. React
 * Router's Link uses "to", whereas Next.js' "Link" component uses "href").
 *
 * The nav items are passed as an array of type "FormpipeSidebarItem", and include all information for each sidebar
 * link to be rendered, including any sub menu links (*currently limited to only one level of sub menu items*). The
 * active path is also passed, allowing for the currently active link to be styled accordingly.
 */
export const Sidebar = <T,>({ items, activePath, LinkComponent, linkPropName }: SidebarProps<T>) => {
  const [sidebarExpanded, { open: openSidebar, close: closeSidebar }] = useDisclosure(false)
  const [popoverOpen, setPopoverOpen] = useState<string>()

  return (
    <Affix position={{ top: 65, left: 0 }}>
      <Paper w={sidebarExpanded ? 300 : 60} className={classes.paper}>
        <List>
          <ScrollArea h={"calc(100vh - 145px"} scrollbars={"y"} scrollbarSize={sidebarExpanded ? 10 : 5}>
            {items.map((navItem: FormpipeSidebarItem) => (
              <>
                <Popover
                  opened={sidebarExpanded ?
                    popoverOpen === navItem.label &&
                    Boolean(navItem.subItems?.length) &&
                    activePath !== navItem.path &&
                    !navItem.subItems?.some((item) => item.path === activePath) :
                    popoverOpen === navItem.label}
                  position={"right-start"}
                >
                  {/** Popover targets for each menu list item */}
                  <Popover.Target>
                    <LinkComponent
                      key={navItem.label}
                      {...{ [linkPropName]: navItem.path } as T}
                      onMouseEnter={() => setPopoverOpen(navItem.label)}
                      onMouseLeave={() => setPopoverOpen(undefined)}
                      className={classes.popoverRoot}
                      style={{ textDecoration: 'none' }}
                    >
                      <ListItem
                        icon={<Flex justify={"center"}><Icon name={navItem.icon} /></Flex>}
                        classNames={{
                          item: classes.item,
                          itemLabel: classes.itemLabel,
                          itemIcon: classes.itemIcon,
                        }}
                        data-active={activePath === navItem.path || (!sidebarExpanded && navItem.subItems?.some((item) => item.path === activePath))}
                        data-submenuheader={sidebarExpanded && navItem.subItems?.some((item) => item.path === activePath)}
                        data-submenuhovered={popoverOpen === navItem.label}
                      >
                        {sidebarExpanded ? navItem.label : null}
                      </ListItem>
                    </LinkComponent>
                  </Popover.Target>
                  {/** Popover sub menu list items for respective menu item */}
                  <Popover.Dropdown
                    onMouseEnter={() => setPopoverOpen(navItem.label)}
                    onMouseLeave={() => setPopoverOpen(undefined)}
                    left={60}
                    p={"0 0 10px 0"}
                    mt={"7px"}
                    ml={sidebarExpanded ? "230px" : "-5px" }
                  >
                    <Text size={"sm"} fw={700} pt={10} px={20}>{navItem.label}</Text>
                    {navItem.subItems?.length &&
                      <List pt={5}>
                        {navItem.subItems?.map((subItem) =>
                          <LinkComponent key={subItem.label} {...{ [linkPropName]: subItem.path } as T}>
                            <ListItem
                              icon={<Flex justify={"center"}><Icon name={subItem.icon} size={"sm"}/></Flex>}
                              classNames={{
                                item: classes.popoverItem,
                                itemLabel: classes.subItemLabel,
                                itemIcon: classes.popoverItemIcon,
                              }}
                            >
                              {subItem.label}
                            </ListItem>
                          </LinkComponent>
                        )}
                      </List>
                    }
                  </Popover.Dropdown>
                </Popover>
                {/** Submenu list items, only rendered when sidebar is expanded */}
                {sidebarExpanded && navItem.subItems?.length &&
                  <Collapse
                    in={activePath === navItem.path || navItem.subItems.some((item) => item.path === activePath)}
                    className={classes.subMenu}
                  >
                    {navItem.subItems.map((subItem) =>
                      <LinkComponent
                        key={subItem.label}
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
                        >
                          {subItem.label}
                        </ListItem>
                      </LinkComponent>
                    )}
                  </Collapse>
                }
              </>
            ))}
          </ScrollArea>
        </List>
        {/** Expand/collapse toggle */}
        <Flex justify={"flex-end"} p={13} h={60}>
          <ActionIcon
            icon={sidebarExpanded ? "arrow-left-from-line" : "arrow-right-from-line"}
            onClick={sidebarExpanded ? closeSidebar : openSidebar}
            variant="subtle"
          />
        </Flex>
      </Paper>
    </Affix>
  )
}
