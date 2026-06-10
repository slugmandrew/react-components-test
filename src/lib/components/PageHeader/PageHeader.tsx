import React, { FC, ReactNode, useEffect, useRef, useState } from "react"
import { Affix, Box, Card, Divider, Flex, Group, Menu, Space, Stack, Text, Transition } from "@mantine/core"
import { useWindowScroll } from "@mantine/hooks"
import { useIsMobile } from "../../hooks/useIsMobile"
import { Title } from "../Title/Title"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { wrapNodeList } from "../../../utils/nodes"
import { FormpipeMenuItem } from "../../../global/types"
import { Icon } from "../Icon/Icon"

export type PageHeaderProps = {
  title: string
  autoFocusTitle?: boolean
  highlight: string | number
  description?: string
  leftSection?: ReactNode[]
  rightSection?: ReactNode[]
  secondaryActions?: FormpipeMenuItem[]
}

type PageHeaderLayoutProps = PageHeaderProps & {
  titleRef: React.RefObject<HTMLHeadingElement>
}

/**
 * PageHeader is a component that simplifies the creation of a page header, taking care of the layout and styling.
 * It is composed of a title, an optional description, and two optional sections
 * on the left and right which are used for actions and buttons.
 *
 * On mobile viewports the right section is affixed to the bottom of the page and is only visible when the user
 * scrolls to the top of the page, or scrolls back up.
 */
export const PageHeader: FC<PageHeaderProps> = ({ ...props }) => {
  const isMobile = useIsMobile()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const hasFocusedTitle = useRef(false)
  const autoFocusTitle = props.autoFocusTitle ?? false

  // Focus once per header mount so rerenders do not steal focus back from page controls.
  useEffect(() => {
    if (!autoFocusTitle || hasFocusedTitle.current) {
      return
    }

    hasFocusedTitle.current = true
    titleRef.current?.focus({ preventScroll: true })
  }, [autoFocusTitle])

  const newProps: PageHeaderProps = {
    ...props,
    autoFocusTitle,
    leftSection: wrapNodeList(props.leftSection),
    rightSection: wrapNodeList(props.rightSection),
  }

  return isMobile ? <MobileLayout {...newProps} titleRef={titleRef} /> : <DesktopLayout {...newProps} titleRef={titleRef} />
}

const MobileLayout: FC<PageHeaderLayoutProps> = ({ title, autoFocusTitle, highlight, description, leftSection, rightSection, secondaryActions, titleRef }) => {
  const [scroll] = useWindowScroll()
  const { sidebarExpanded, activeHeaderPanel, activeLeftPanel, activeRightPanel } = useGlobalStore()
  const atTopOfPage = scroll.y === 0
  const prevScrollY = useRef(scroll.y)
  const [isScrollingUp, setIsScrollingUp] = useState(false)

  useEffect(() => {
    if (scroll.y < prevScrollY.current) {
      setIsScrollingUp(true)
    } else {
      setIsScrollingUp(false)
    }
    prevScrollY.current = scroll.y
  }, [scroll.y])

  const isAnyPanelActive = !!activeLeftPanel || !!activeRightPanel || !!activeHeaderPanel

  const mounted = (atTopOfPage || isScrollingUp) && !isAnyPanelActive && !sidebarExpanded

  return (
    <Stack gap={"xs"}>
      <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
        <Title ref={titleRef} highlight={highlight} autoFocusTitle={autoFocusTitle}>
          {title}
        </Title>
        {secondaryActions && <SecondaryActionsMenu items={secondaryActions} mobile={true} />}
      </Group>

      {description && <Text>{description}</Text>}

      {leftSection && <Stack>{leftSection}</Stack>}
      <Affix position={{ bottom: 0, right: 0 }} w={"100%"}>
        <Transition transition="slide-up" mounted={mounted && !!rightSection} keepMounted>
          {(transitionStyles) => (
            <Box style={transitionStyles}>
              <Card w={"100%"} radius={0}>
                <Flex gap={"sm"} direction={"column-reverse"}>
                  {rightSection}
                </Flex>
              </Card>
            </Box>
          )}
        </Transition>
      </Affix>
    </Stack>
  )
}

const DesktopLayout: FC<PageHeaderLayoutProps> = ({ title, autoFocusTitle, highlight, description, leftSection, rightSection, secondaryActions, titleRef }) => {
  return (
    <Stack>
      <Group justify={"space-between"} align={"flex-start"} wrap={"nowrap"}>
        <Flex direction={"row"} gap={"sm"}>
          <Title ref={titleRef} highlight={highlight} autoFocusTitle={autoFocusTitle}>
            {title}
          </Title>
          {leftSection && (
            <Group justify={"stretch"} wrap={"nowrap"}>
              <Divider orientation="vertical" />
              {leftSection}
            </Group>
          )}
        </Flex>

        <Group wrap={"nowrap"}>
          {rightSection}
          {secondaryActions && <SecondaryActionsMenu items={secondaryActions} mobile={false} />}
        </Group>
      </Group>
      {description && <Text>{description}</Text>}
    </Stack>
  )
}

const SecondaryActionsMenu: FC<{ items: FormpipeMenuItem[]; mobile: boolean }> = ({ items, mobile }) => (
  <Menu shadow={"md"} position={"bottom-end"}>
    <Menu.Target>
      <ActionIcon variant={"subtle"} size={mobile ? "xs" : "md"} matchFormSize icon={"ellipsis-vertical"} />
    </Menu.Target>
    <Menu.Dropdown>
      {items.map((item, index) => (
        <Menu.Item
          miw={150}
          key={index}
          leftSection={
            <Group w={16} align={"center"} justify={"center"}>
              {item.icon ? <Icon name={item.icon} /> : <Space w={12} />}
            </Group>
          }
          onClick={(event) => {
            event.stopPropagation()
            item.onClick()
          }}
          p={"sm"}>
          <Text size={"sm"} px={"sm"}>
            {item.label}
          </Text>
        </Menu.Item>
      ))}
    </Menu.Dropdown>
  </Menu>
)
