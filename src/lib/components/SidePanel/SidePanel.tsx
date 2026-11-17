import React, { CSSProperties, FC, ReactNode, useId, useState } from "react"
import { Box, Divider, Group, Paper, Text } from "@mantine/core"
import { FormpipeLength } from "../../../global/types"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import classes from "./SidePanel.module.css"

type SidePanelSide = "left" | "right"

type SidePanelSection = {
  content: ReactNode
  subtle?: boolean
}

export type SidePanelProps = {
  title: string | ReactNode
  collapsedTitle?: string
  side?: SidePanelSide
  width?: FormpipeLength
  collapsedWidth?: FormpipeLength
  headerContent?: ReactNode
  subtleHeader?: boolean
  footer?: SidePanelSection
  collapsible?: boolean
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  children: ReactNode
}

/**
 * An in-flow side panel that reserves page space and can collapse down to a narrow title rail.
 */
export const SidePanel: FC<SidePanelProps> = ({
  title,
  collapsedTitle,
  side = "left",
  width = 360,
  collapsedWidth = 50,
  headerContent,
  subtleHeader,
  footer,
  collapsible = true,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  children,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed)
  const isCollapsed = collapsed ?? internalCollapsed
  const isStringTitle = typeof title === "string"
  const railTitle = collapsedTitle ?? (isStringTitle ? title : "Panel")
  const contentId = useId()

  const toggleCollapsed = () => {
    const nextCollapsed = !isCollapsed

    if (collapsed === undefined) {
      setInternalCollapsed(nextCollapsed)
    }

    onCollapsedChange?.(nextCollapsed)
  }

  const style = {
    "--side-panel-width": toCssLength(width),
    "--side-panel-collapsed-width": toCssLength(collapsedWidth),
  } as CSSProperties

  const collapseIcon =
    side === "left" ? (isCollapsed ? "arrow-right-from-line" : "arrow-left-to-line") : isCollapsed ? "arrow-left-from-line" : "arrow-right-to-line"

  return (
    <Paper className={classes.panel} style={style} mod={{ collapsed: isCollapsed, side }} data-testid={`side-panel-${side}`}>
      <Box className={classes.rail} data-side={side} data-testid={"side-panel-rail"} aria-hidden={!isCollapsed}>
        {collapsible && (
          <ActionIcon
            tooltip={"Expand"}
            icon={collapseIcon}
            size={"md"}
            variant={"subtle"}
            onClick={toggleCollapsed}
            aria-label={`Expand ${railTitle}`}
            aria-expanded={!isCollapsed}
            aria-controls={contentId}
          />
        )}
        <Text className={classes.railTitle} data-side={side}>
          {railTitle}
        </Text>
      </Box>

      <Box id={contentId} className={classes.content} aria-hidden={isCollapsed}>
        <Box className={classes.header} p={"md"} data-testid={"side-panel-header"} mod={{ subtle: subtleHeader }}>
          <Group justify={"space-between"} wrap={"nowrap"} gap={"xs"}>
            {isStringTitle ? (
              <Text className={classes.title} pt={5} fz="md" fw={700}>
                {title}
              </Text>
            ) : (
              <Box className={classes.title}>{title}</Box>
            )}
            <Group gap={"xs"} wrap={"nowrap"}>
              {headerContent}
              {headerContent && collapsible && <Divider orientation={"vertical"} mx={"sm"} />}
              {collapsible && (
                <ActionIcon
                  tooltip={"Collapse"}
                  icon={collapseIcon}
                  size={"md"}
                  variant={"subtle"}
                  onClick={toggleCollapsed}
                  aria-label={`Collapse ${railTitle}`}
                  aria-expanded={!isCollapsed}
                  aria-controls={contentId}
                />
              )}
            </Group>
          </Group>
        </Box>
        <Box className={classes.body} p={"lg"} data-testid={"side-panel-body"}>
          {children}
        </Box>
        {footer && (
          <Box p={"md"} px={"lg"} className={classes.footer} data-testid={"side-panel-footer"} mod={{ subtle: footer.subtle }}>
            {footer.content}
          </Box>
        )}
      </Box>
    </Paper>
  )
}

function toCssLength(length: FormpipeLength): string {
  return typeof length === "number" ? `${length}px` : length
}
