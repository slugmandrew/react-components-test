import React, { FC, ReactNode, useEffect } from "react"
import { Affix, Box, Divider, Group, Paper, Text, Transition, FocusTrap } from "@mantine/core"
import { useFocusReturn } from "@mantine/hooks"
import classes from "./SideDrawer.module.css"
import { SideDrawerSection, SideDrawerLocation } from "../../../global/types"
import { useIsMobile } from "../../hooks/useIsMobile"
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll"
import { useSideDrawer } from "../../hooks/useSideDrawer"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { useHandleEscapeKeyClose } from "../../hooks/useHandleEscapeKeyClose"

type SideDrawerProps = {
  name: string
  location?: SideDrawerLocation
  title: string
  keepMounted?: boolean
  // We don't use SideDrawerSection as we always want to render a header because it includes the close button and title
  headerContent?: ReactNode
  subtleHeader?: boolean
  footer?: SideDrawerSection
  pinnable?: boolean
  children: ReactNode
  onClose?: () => void | undefined
}

/**
 * A side drawer component that can be used to display content in a side panel.
 *
 * @param name The name of the side drawer. This is used to register the drawer with the global store.
 * @param location The location of the side drawer. This is used to register the drawer with the global store.
 * @param title The title of the side drawer or a custom ReactNode. This is displayed in the header of the side drawer.
 * @param keepMounted Whether the side drawer should be kept mounted when closed.
 * @param headerContent The header content of the side drawer, usually a button of some kind.
 * @param subtleHeader Whether the header should be subtle (gray background, no borders).
 * @param footer The footer content of the side drawer, can be anything. Also takes a `subtle` prop to make the footer gray, with no borders.
 * @param pinnable Whether the side drawer should be pinnable. Defaults to false.
 * @param children The main content of the side drawer. A <Stack> component is recommended.
 * @param onClose An optional onClose function for conditional logic.
 */
export const SideDrawer: FC<SideDrawerProps> = ({
  name,
  location = "right",
  title,
  keepMounted,
  headerContent,
  subtleHeader,
  footer,
  pinnable,
  children,
  onClose,
}) => {
  const isMobile = useIsMobile()

  // Register the drawer with the global store
  const { opened, close, pinned, pin, unpin } = useSideDrawer(name, location)

  // Helper to check if title is a string
  const isStringTitle = typeof title === "string"

  // prevent double scrollbars when the side drawer is open
  useLockBodyScroll(opened)

  // Used in tandem with the FocusTrap component that wraps the Paper to ensure focus is returned when drawer closes
  // shouldReturnFocus is true by default, setting it explicitly for clarity, however
  const returnFocus = useFocusReturn({
    opened: opened,
    shouldReturnFocus: true,
  })

  useEffect(() => {
    if (!opened) {
      returnFocus()
      console.log("SideDrawer closed, returning focus")
    }
  }, [opened])

  const align = location === "header" ? "right" : location

  // z-index of the AppShell is 100, so we need to set the z-index of the side drawers to be higher than that
  const zIndex = location === "header" ? 112 : location === "left" ? 111 : 110
  return (
    <Affix position={{ top: 0, right: 0 }} zIndex={zIndex}>
      <Transition mounted={opened} transition={align === "right" ? "slide-left" : "slide-right"} duration={250} timingFunction="ease" keepMounted={keepMounted}>
        {(transitionStyles) => (
          <FocusTrap active={opened}>
            <Paper
              className={classes.drawer}
              style={transitionStyles}
              mod={{ align }}
              data-testid={`side-drawer-${location}`}
              role="dialog"
              aria-modal="true"
              aria-label={`Edit ${title}`}
              onKeyDown={(e) => (e.key === "Escape" ? useHandleEscapeKeyClose(onClose, close) : null)}>
              <Box className={classes.header} data-testid={"side-drawer-header"} mod={{ subtle: subtleHeader }}>
                <Group justify={"space-between"} p={"md"} px={isMobile ? "md" : "lg"}>
                  {isStringTitle ? (
                    <Text pt={5} fz="md" fw={700}>
                      {title}
                    </Text>
                  ) : (
                    title
                  )}
                  <Group gap={"xs"}>
                    {headerContent}
                    {headerContent && <Divider orientation={"vertical"} mx={"sm"} />}
                    {pinnable && (
                      <ActionIcon
                        tooltip={pinned ? "Unpin this panel" : "Pin this panel"}
                        icon={pinned ? "thumbtack-slash" : "thumbtack"}
                        size={"md"}
                        variant={pinned ? "filled" : "subtle"}
                        onClick={() => (pinned ? unpin() : pin())}
                        aria-label={"Pin"}
                      />
                    )}
                    <ActionIcon
                      variant={"subtle"}
                      icon={"xmark"}
                      disabled={pinned}
                      size={"md"}
                      onClick={() => (onClose ? onClose() : close())}
                      aria-label={"Close"}
                    />
                  </Group>
                </Group>
              </Box>
              <Box className={`${classes.body} side-drawer-body`} h={"100%"} p={isMobile ? "md" : "lg"} data-testid={"side-drawer-body"}>
                {children}
              </Box>
              {footer && (
                <Box p={"md"} px={isMobile ? "md" : "lg"} className={classes.footer} data-testid={"side-drawer-footer"} mod={{ subtle: footer?.subtle }}>
                  {footer?.content}
                </Box>
              )}
            </Paper>
          </FocusTrap>
        )}
      </Transition>
    </Affix>
  )
}
