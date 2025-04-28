import React, { FC, ReactNode, useEffect, useState } from "react"
import { Affix, Box, CloseButton, Group, Paper, ThemeIcon, Tooltip, Transition, UnstyledButton } from "@mantine/core"
import classes from "./SideDrawerTabbed.module.css"
import { useIsMobile } from "../../hooks/useIsMobile"
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll"
import { Icon } from "../Icon/Icon"

export type SideDrawerTab = {
  id: string
  title: string
  content: ReactNode
  canPopOut?: boolean
}

type SideDrawerTabbedProps = {
  opened: boolean
  close: () => void
  keepMounted?: boolean
  tabs: SideDrawerTab[]
}

/**
 * A side drawer component that can be used to display content in a panel, with an expandable content area.
 *
 * @param title The title of the side drawer.
 * @param opened Whether the side drawer is open or closed.
 * @param close The function to call when the side drawer is closed.
 * @param keepMounted Whether the side drawer should be kept mounted when closed.
 */
export const SideDrawerTabbed: FC<SideDrawerTabbedProps> = ({ opened, close, keepMounted, tabs }) => {
  const isMobile = useIsMobile()
  // prevent double scrollbars when the side drawer is open
  useLockBodyScroll(opened)

  const [activeTab, setActiveTab] = useState(tabs[0].id)
  const [expanded, setExpanded] = useState(false)

  // Some extra state to manage the button animations:
  const [buttonExpanded, setButtonExpanded] = useState(false) // Used to add a slight delay to the expand animation
  const [buttonReady, setButtonReady] = useState(false) // Used to ensure the button slides out when the drawer is opened

  useEffect(() => {
    if (opened) {
      // Force a second render so the button CSS animation runs correctly on load
      setTimeout(() => {
        setButtonReady(true)
      }, 0)
    } else {
      setButtonReady(false)
    }
  }, [opened])

  const expand = () => {
    setExpanded((current) => {
      const next = !current

      // Set button move slightly delayed, for a slicker feel
      setTimeout(() => {
        setButtonExpanded(next)
      }, 50)

      return next
    })

    // On expand, if the first tab is currently selected, select the second tab
    if (!expanded && activeTab === tabs[0].id) setActiveTab(tabs[1].id)
    // On collapse, if the first tab is not selected, select it
    if (expanded && activeTab !== tabs[0].id) setActiveTab(tabs[0].id)
  }

  const animationProps = { transition: "slide-left", duration: 250, timingFunction: "ease" } as const

  return (
    <>
      {/* Main Panel */}
      <Affix zIndex={10}>
        <Transition mounted={opened} {...animationProps} keepMounted={keepMounted}>
          {(transitionStyles) => {
            // Sometimes we slice off the first tab
            const currentTabs = tabs.slice(expanded ? 1 : 0)
            return (
              <>
                <Paper className={classes.mainDrawer} style={transitionStyles} mod={{ mobile: isMobile }} data-testid={"side-drawer"}>
                  <Box className={classes.header} data-testid={"side-drawer-header"}>
                    <Group justify={"space-between"} p={"md"} px={isMobile ? "md" : "lg"}>
                      <Group>
                        {currentTabs.map((tab) => (
                          <UnstyledButton key={tab.id} onClick={() => setActiveTab(tab.id)}>
                            {tab.title}
                          </UnstyledButton>
                        ))}
                      </Group>
                      <CloseButton size={"md"} onClick={close} />
                    </Group>
                  </Box>
                  <Box className={classes.body} h={"100%"} p={isMobile ? "md" : "lg"} data-testid={"side-drawer-body"}>
                    {currentTabs.find((tab) => tab.id === activeTab)?.content}
                  </Box>
                </Paper>
                {/* Floating Button - HOW TO MAKE THIS SLIDE OUT WITH THE PANEL? */}
                <Tooltip label={expanded ? "Collapse" : "Expand"} position={"left"} openDelay={500}>
                  <ThemeIcon
                    style={{
                      // position based on readyness and panel expansion
                      right: !opened ? 0 : !buttonReady ? 0 : buttonExpanded ? 1182 : 582,
                      // fade out as we close the panel
                      opacity: opened && buttonReady ? 1 : 0,
                      // nice animation that slides and rotates the button
                      transition: "right 250ms ease, transform 300ms ease, opacity 250ms ease",
                      transform: buttonExpanded ? "rotate(-180deg)" : "rotate(0deg)",
                    }}
                    radius="xl"
                    size="lg"
                    onClick={expand}
                    className={classes.floatingButton}
                    mod={{ expanded }}
                    variant={"filled"}
                    bg={"secondary.0"}
                    c={"dark"}>
                    <Icon name={"arrow-left-from-line"} />
                  </ThemeIcon>
                </Tooltip>
              </>
            )
          }}
        </Transition>
      </Affix>
      {/* Secondary Panel */}
      <Affix zIndex={9}>
        <Transition mounted={opened && expanded} {...animationProps} keepMounted={keepMounted}>
          {(transitionStyles) => (
            <Paper className={classes.secondaryDrawer} style={transitionStyles} mod={{ mobile: isMobile }} data-testid={"side-drawer"}>
              <Box className={classes.header} data-testid={"side-drawer-header"}>
                <Group justify={"space-between"} p={"md"} px={isMobile ? "md" : "lg"}>
                  <Group>
                    <UnstyledButton disabled key={tabs[0].id}>
                      {tabs[0].title}
                    </UnstyledButton>
                  </Group>
                </Group>
              </Box>
              <Box className={classes.body} h={"100%"} p={isMobile ? "md" : "lg"} data-testid={"side-drawer-body"}>
                {tabs[0].content}
              </Box>
            </Paper>
          )}
        </Transition>
      </Affix>
    </>
  )
}
