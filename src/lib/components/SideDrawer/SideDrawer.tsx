import React, { FC, ReactNode } from "react"
import { Affix, Box, CloseButton, Divider, Group, Paper, Stack, Text, Transition } from "@mantine/core"
import classes from "./SideDrawer.module.css"
import { useIsMobile } from "../../hooks/useIsMobile"
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll"

type SideDrawerProps = {
  title: string
  opened: boolean
  close: () => void
  keepMounted?: boolean
  headerContent?: ReactNode
  footerContent?: ReactNode
  subtleHeader?: boolean
  subtleFooter?: boolean
  align?: "left" | "right"
  children: ReactNode
}

/**
 * A side drawer component that can be used to display content in a side panel.
 *
 * @param title The title of the side drawer.
 * @param opened Whether the side drawer is open or closed.
 * @param close The function to call when the side drawer is closed.
 * @param keepMounted Whether the side drawer should be kept mounted when closed.
 * @param headerContent The header content of the side drawer, usually a button of some kind.
 * @param footerContent The footer content of the side drawer, can be anything.
 * @param subtleHeader Whether the header should be gray, with no borders. Defaults to false.
 * @param subtleFooter Whether the footer should be gray, with no borders. Defaults to false.
 * @param align The side the drawer should open from. Can be "left" or "right". Defaults to "right".
 * @param children The main content of the side drawer. A <Stack> component is recommended.
 */
export const SideDrawer: FC<SideDrawerProps> = ({
  title,
  opened,
  close,
  keepMounted,
  headerContent,
  footerContent,
  subtleHeader = false,
  subtleFooter = false,
  align = "right",
  children,
}) => {
  const isMobile = useIsMobile()
  // prevent double scrollbars when the side drawer is open
  useLockBodyScroll(opened)

  return (
    <Affix position={{ top: 0, right: 0 }}>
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
            {footerContent && (
              <Box p={"md"} px={isMobile ? "md" : "lg"} className={classes.footer} data-testid={"side-drawer-footer"} mod={{ subtle: subtleFooter }}>
                <Group>{footerContent}</Group>
              </Box>
            )}
          </Paper>
        )}
      </Transition>
    </Affix>
  )
}
