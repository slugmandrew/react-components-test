import { FC, ReactNode, useLayoutEffect, useRef } from "react"
import { Box, Stack } from "@mantine/core"
import { useDocumentTitle } from "@mantine/hooks"
import { FormpipeSize } from "../../../global/types"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { PageHeader, PageHeaderProps } from "../PageHeader/PageHeader"
import classes from "./Page.module.css"

export type PageProps = {
  header: PageHeaderProps
  title?: string
  gap?: FormpipeSize
  leftPanel?: ReactNode
  rightPanel?: ReactNode
  children?: ReactNode
}

/**
 * A Page component to be used at the top level of each page with all other content contained within it.
 * Is responsible for setting the Document Title, wrapping content with a Stack with consistent gap value and the Page Header.
 * Prefer Page for the standard scroll layout; when a custom page header is needed,
 * use SimplePage instead.
 *
 * @param header - Heading, description, and action configuration passed to PageHeader.
 * @param title - Browser tab title override; defaults to header.title and does not change the visible heading.
 * @param gap - Gap within the main page stack. Defaults to lg.
 * @param leftPanel - Optional in-flow panel to the left of the scrolling page.
 * @param rightPanel - Optional in-flow panel to the right of the scrolling page.
 * @param children - Content beneath the sticky page header.
 */
export const Page: FC<PageProps> = ({ title, header, gap, leftPanel, rightPanel, children }) => {
  const mainRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const main = mainRef.current
    const pageHeader = main?.querySelector(":scope > [data-page-header]")
    if (!main || !(pageHeader instanceof HTMLElement)) return

    // Descendant sticky navigation follows the header throughout its size transition.
    const updateTabs = () => {
      const headerBottom = pageHeader.getBoundingClientRect().bottom
      const tabs = main.querySelectorAll<HTMLElement>('[role="tablist"][data-sticky]')
      const positions = Array.from(tabs, (tab) => ({ tab, bounds: tab.getBoundingClientRect() }))
      for (const { tab, bounds } of positions) {
        // Transfer the shadow only when visible tabs meet the header, including
        // tabs which start farther down the page or leave at their container end.
        const pinned = main.scrollTop > 0 && bounds.width > 0 && bounds.top <= headerBottom + 1 && bounds.bottom > headerBottom + 1
        tab.toggleAttribute("data-page-tabs-stuck", pinned)
      }
    }
    const updateOffset = () => {
      main.style.setProperty("--page-sticky-offset", `${pageHeader.getBoundingClientRect().height}px`)
      updateTabs()
    }
    updateOffset()
    const observer = new ResizeObserver(updateOffset)
    observer.observe(pageHeader)
    const content = contentRef.current
    if (content) observer.observe(content)
    // Tabs can mount or switch without changing the content's overall size.
    const mutations = new MutationObserver(updateTabs)
    if (content) mutations.observe(content, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-sticky", "hidden"] })
    main.addEventListener("scroll", updateTabs, { passive: true })
    return () => {
      main.removeEventListener("scroll", updateTabs)
      mutations.disconnect()
      main.querySelectorAll("[data-page-tabs-stuck]").forEach((tab) => tab.removeAttribute("data-page-tabs-stuck"))
      observer.disconnect()
      main.style.removeProperty("--page-sticky-offset")
    }
  }, [])

  const { currentAppName } = useGlobalStore()
  useDocumentTitle(`${title ?? header.title} - ${currentAppName ? currentAppName : "Lasernet Group"}`)

  return (
    <Box className={classes.layout}>
      {leftPanel}
      <Stack ref={mainRef} className={classes.main} gap={gap ?? "lg"}>
        <PageHeader {...header} highlight={header.highlight ?? 1} />
        <Box ref={contentRef} className={classes.content}>
          {children}
        </Box>
      </Stack>
      {rightPanel}
    </Box>
  )
}

type SimplePage = {
  pageTitle: string
  children?: ReactNode
}

/**
 * A simple component for wrapping a custom page header component for purposes of setting the Document Title.
 * Prefer Page component where possible.
 *
 * @param pageTitle - Browser tab title, suffixed with the current app name or Lasernet Group.
 * @param children - Optional content including a custom header.
 */
export const SimplePage: FC<SimplePage> = ({ pageTitle, children }) => {
  const { currentAppName } = useGlobalStore()
  useDocumentTitle(`${pageTitle} - ${currentAppName ? currentAppName : "Lasernet Group"}`)

  return (
    <Stack className={classes.simple} gap={"lg"}>
      {children}
    </Stack>
  )
}
