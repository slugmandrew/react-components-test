import { FC, ReactNode, useEffect, useRef, useState } from "react"
import { Affix, Box, Card, Divider, Flex, Group, Menu, Text, Transition } from "@mantine/core"
import { Title } from "../Title/Title"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { wrapNodeList } from "../../../utils/nodes"
import { FormpipeMenuItem } from "../../../global/types"
import { IconGraphic } from "../Icon/IconGraphic"
import classes from "./PageHeader.module.css"
import { useIsMobile } from "../../hooks/useIsMobile"
import { useGlobalStore } from "../../hooks/useGlobalStore"

export type PageHeaderProps = {
  title: string
  autoFocusTitle?: boolean
  highlight: string | number
  description?: string
  controls?: ReactNode[]
  titleSection?: ReactNode
  leftSection?: ReactNode[]
  rightSection?: ReactNode[]
  secondaryActions?: FormpipeMenuItem[]
}

/**
 * Keeps the title and actions visible while the page scrolls, with a compact
 * appearance after scrolling. The supplemental description scrolls with the page.
 * Page supplies a scroll area below the app bar.
 * Mobile actions remain full size in a bottom tray that appears when scrolling up or at the top.
 * Standalone headers stick below the AppShell header (or the viewport top).
 *
 * Custom controls can opt into the inherited --page-header-button-height,
 * --page-header-button-padding and --page-header-button-font-size properties.
 * Use --page-header-sticky-top to override the offset in a custom scroll area.
 *
 * @param title - Page heading, retained for accessibility when titleSection replaces its visible content.
 * @param autoFocusTitle - Focus the heading on mount unless titleSection is supplied. Defaults to true.
 * @param highlight - Text or one-based word index to highlight in the title.
 * @param description - Optional supporting text that scrolls with the page.
 * @param controls - Optional controls to display on the right.
 * @param titleSection - Replaces the title and left section, preserving right-hand actions and the mobile tray. The title remains accessible.
 * @param leftSection - Controls beside the title; hidden when titleSection is supplied.
 * @param rightSection - Page actions, moved to a bottom tray on mobile.
 * @param secondaryActions - Additional actions shown in the More page actions menu.
 */
export const PageHeader: FC<PageHeaderProps> = ({
  title,
  autoFocusTitle = true,
  highlight,
  description,
  controls,
  titleSection,
  leftSection,
  rightSection,
  secondaryActions,
}) => {
  const isMobile = useIsMobile()
  const hasTitleSection = !!titleSection
  const hideMobileActions = useGlobalStore((state) => state.sidebarExpanded || !!state.activeTopPanel || !!state.activeLeftPanel || !!state.activeRightPanel)
  const headerRef = useRef<HTMLDivElement>(null)
  const trayRef = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [mobileActionsVisible, setMobileActionsVisible] = useState(true)

  useEffect(() => {
    const header = headerRef.current
    if (!header) return

    // Sticky positioning and compact detection must use the same scroll owner.
    const scrollArea = getScrollArea(header)
    const scrollTarget = scrollArea ?? window
    // Header compaction must not look like an upward scroll to the tray.
    const scrollElement = scrollArea ?? document.documentElement
    const originalScrollAnchoring = scrollElement.style.overflowAnchor
    scrollElement.style.overflowAnchor = "none"
    let previousScrollTop = 0
    const update = () => {
      const scrollTop = scrollArea ? scrollArea.scrollTop : window.scrollY
      const scrollRange = scrollArea ? scrollArea.scrollHeight - scrollArea.clientHeight : document.documentElement.scrollHeight - window.innerHeight

      if (scrollTop === 0 || scrollTop !== previousScrollTop) {
        setMobileActionsVisible(scrollTop === 0 || scrollTop < previousScrollTop)
      }
      previousScrollTop = scrollTop

      // Hysteresis avoids flicker near the threshold. Short pages stay expanded
      // if shrinking could remove their scrollbar and repeatedly reset scrollTop.
      setCompact((wasCompact) => (wasCompact ? scrollTop > 0 : scrollTop > 24 && scrollRange > header.offsetHeight))
    }
    update()
    scrollTarget.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      scrollTarget.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      scrollElement.style.overflowAnchor = originalScrollAnchoring
    }
  }, [])

  useEffect(() => {
    const header = headerRef.current
    const tray = trayRef.current
    if (!isMobile || !header || !tray) return

    // Reserve the tray's actual height so the last page content can scroll clear
    // of it, including when actions wrap or the device safe area adds padding.
    const scrollArea = getScrollArea(header) ?? document.body
    const originalPadding = scrollArea.style.paddingBottom
    const basePadding = getComputedStyle(scrollArea).paddingBottom
    const reserveSpace = () => {
      const height = tray.getBoundingClientRect().height
      if (height > 0) scrollArea.style.paddingBottom = `calc(${basePadding} + ${height}px)`
    }
    const observer = new ResizeObserver(reserveSpace)
    observer.observe(tray)
    reserveSpace()
    return () => {
      observer.disconnect()
      scrollArea.style.paddingBottom = originalPadding
    }
  }, [isMobile, !!rightSection?.length])

  return (
    <>
      <Box
        ref={headerRef}
        className={classes.root}
        data-page-header=""
        data-mobile={isMobile || undefined}
        data-compact={compact || undefined}
        data-with-description={!!description || !!controls || undefined}>
        <Box className={classes.row}>
          <Box className={hasTitleSection ? classes.hiddenHeading : classes.heading}>
            <Title highlight={highlight} autoFocusTitle={autoFocusTitle && !hasTitleSection}>
              {title}
            </Title>
            {!hasTitleSection && leftSection && (
              <Box className={classes.leftSection}>
                <Divider orientation="vertical" className={classes.divider} />
                {wrapNodeList(leftSection)}
              </Box>
            )}
          </Box>
          {hasTitleSection && <Box className={classes.titleSection}>{titleSection}</Box>}
          {(!isMobile && rightSection?.length) || secondaryActions?.length ? (
            <Box className={classes.actions}>
              {!isMobile && wrapNodeList(rightSection)}
              {secondaryActions?.length ? <SecondaryActionsMenu items={secondaryActions} /> : null}
            </Box>
          ) : null}
        </Box>
        {isMobile && !!rightSection?.length && (
          <Affix withinPortal={false} position={{ bottom: "var(--app-shell-footer-offset, 0px)", right: 0 }} w="100%">
            <Transition transition="slide-up" mounted={mobileActionsVisible && !hideMobileActions} keepMounted>
              {(transitionStyles) => (
                <Card ref={trayRef} className={classes.mobileTray} style={transitionStyles} radius={0} data-page-header-actions="">
                  <Flex gap="sm" direction="column-reverse">
                    {wrapNodeList(rightSection)}
                  </Flex>
                </Card>
              )}
            </Transition>
          </Affix>
        )}
      </Box>
      {(description || controls) && (
        <Group className={classes.description} justify={description ? "space-between" : "flex-end"}>
          {description && description}
          {controls && controls}
        </Group>
      )}
    </>
  )
}

function getScrollArea(header: HTMLElement) {
  let parent = header.parentElement
  while (parent && !/(auto|scroll|hidden|overlay)/.test(getComputedStyle(parent).overflowY)) {
    parent = parent.parentElement
  }
  return parent
}

const SecondaryActionsMenu: FC<{ items: FormpipeMenuItem[] }> = ({ items }) => (
  <Menu shadow="md" position="bottom-end">
    <Menu.Target>
      <ActionIcon variant="subtle" size="md" matchFormSize icon="ellipsis-vertical" aria-label="More page actions" />
    </Menu.Target>
    <Menu.Dropdown>
      {items.map((item, index) => (
        <Menu.Item
          miw={150}
          key={index}
          leftSection={
            <Group w={16} align="center" justify="center">
              <IconGraphic icon={item.icon} />
            </Group>
          }
          onClick={(event) => {
            event.stopPropagation()
            item.onClick()
          }}
          p="sm">
          <Text size="sm" px="sm">
            {item.label}
          </Text>
        </Menu.Item>
      ))}
    </Menu.Dropdown>
  </Menu>
)
