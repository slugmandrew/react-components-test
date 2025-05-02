import React, { FC, ReactNode } from "react"
import { Affix, Box, CloseButton, Divider, Group, Paper, Stack, Text, Transition } from "@mantine/core"
import classes from "./SideDrawer.module.css"
import { useIsMobile } from "../../hooks/useIsMobile"
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll"
import { SideDrawerSection, SideDrawerType } from "global/types"
import { useSideDrawer } from "lib/hooks/useSideDrawer"

type SideDrawerProps = {
  name: string
  type: SideDrawerType
  title: string
  keepMounted?: boolean
  // We don't use SideDrawerSection as we always want to render a header because it includes the close button and title
  headerContent?: ReactNode
  subtleHeader?: boolean
  footer?: SideDrawerSection
  align?: "left" | "right"
  children: ReactNode
}

/**
 * A side drawer component that can be used to display content in a side panel.
 *
 * @param title The title of the side drawer.
 * @param opened Whether the side drawer is open or closed.
 * @param keepMounted Whether the side drawer should be kept mounted when closed.
 * @param headerContent The header content of the side drawer, usually a button of some kind.
 * @param subtleHeader Whether the header should be subtle (gray background, no borders).
 * @param footer The footer content of the side drawer, can be anything. Also takes a `subtle` prop to make the footer gray, with no borders.
 * @param align The side the drawer should open from. Can be "left" or "right". Defaults to "right".
 * @param children The main content of the side drawer. A <Stack> component is recommended.
 */
export const SideDrawer: FC<SideDrawerProps> = ({ name, type, title, keepMounted, headerContent, subtleHeader, footer, align = "right", children }) => {
  const isMobile = useIsMobile()

  // Register the drawer with the global store
  const { opened, close } = useSideDrawer(name, type)

  // prevent double scrollbars when the side drawer is open
  useLockBodyScroll(opened)

  return (
    <Affix position={{ top: 0, right: 0 }} zIndex={type === "header" ? 101 : 100}>
      <Transition mounted={opened} transition={align === "right" ? "slide-left" : "slide-right"} duration={250} timingFunction="ease" keepMounted={keepMounted}>
        {(transitionStyles) => (
          <Paper className={classes.drawer} style={transitionStyles} mod={{ mobile: isMobile, align }} data-testid={"side-drawer"}>
            <Box className={classes.header} data-testid={"side-drawer-header"} mod={{ subtle: subtleHeader }}>
              <Group justify={"space-between"} p={"md"} px={isMobile ? "md" : "lg"}>
                <Text pt={5} fz={"md"} fw={700}>
                  {title}
                </Text>
                <Group>
                  {headerContent}
                  {headerContent && <Divider orientation={"vertical"} />}
                  <CloseButton size={"md"} onClick={close} />
                </Group>
              </Group>
            </Box>
            <Box className={classes.body} h={"100%"} p={isMobile ? "md" : "lg"} data-testid={"side-drawer-body"}>
              {children}
            </Box>
            {footer && (
              <Box p={"md"} px={isMobile ? "md" : "lg"} className={classes.footer} data-testid={"side-drawer-footer"} mod={{ subtle: footer?.subtle }}>
                {footer?.content}
              </Box>
            )}
          </Paper>
        )}
      </Transition>
    </Affix>
  )
}
