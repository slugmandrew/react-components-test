import React, { FC } from "react"
import { Card, Center, CloseButton, Group, Indicator, ScrollArea, Stack, Text, Title, Tooltip, Transition } from "@mantine/core"
import { FormpipeNotification } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { Button } from "../Button/Button"
import classes from "./NotificationDrawer.module.css"
import { SideDrawer } from "../SideDrawer/SideDrawer"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { iconName } from "../../hooks/useToast"
import { useNotificationStorage } from "../../hooks/useNotificationStorage"

export const NotificationDrawer: FC = () => {
  const { activeSidePanel, setActiveSidePanel } = useGlobalStore()
  const opened = activeSidePanel === "notification"
  const toggle = () => setActiveSidePanel(opened ? "none" : "notification")
  const close = () => setActiveSidePanel("none")

  const [storedNotifications, setStoredNotifications] = useNotificationStorage()

  const panelContent =
    storedNotifications.length > 0 ? (
      <Stack gap={"xs"} px={"lg"}>
        {storedNotifications
          // Filter out any temporary states
          .filter((value) => !value.loading && !value.progress)
          // Reverse the order to show the latest notifications first
          .reverse()
          .map((notification) => (
            <CustomNotification key={`${notification.title}-${notification.timestamp}`} {...notification} />
          ))}
      </Stack>
    ) : (
      <Card m={"lg"} withBorder>
        <Center p={"lg"}>
          <Text fw={700}>No notifications 🌞</Text>
        </Center>
      </Card>
    )
  return (
    <>
      <Tooltip label={"Notifications"}>
        <Indicator size={6} offset={7} position="top-end" color="primary.6" disabled={storedNotifications.length === 0}>
          <ActionIcon variant="subtle" aria-label="Notification Drawer" icon={"bell"} onClick={toggle} data-selected={opened} />
        </Indicator>
      </Tooltip>
      <Transition mounted={opened} transition="slide-left" duration={200} timingFunction="ease">
        {(transitionStyles) => (
          <SideDrawer
            header={
              <Group justify={"space-between"} p={"md"} px={"lg"}>
                <Text pt={5} fz={"md"} fw={700}>
                  Notifications
                </Text>
                <CloseButton size={"md"} onClick={close} />
              </Group>
            }
            content={
              <>
                <Group h={65} p={"md"} px={"lg"} justify={"space-between"}>
                  <Title order={6} pt={5} fz={"sm"} fw={700}>
                    LATEST
                  </Title>
                  <Button leftIcon={"envelope-open"} variant="outline" onClick={() => setStoredNotifications([])} size={"xs"}>
                    Mark all as read
                  </Button>
                </Group>
                <ScrollArea className={classes.scrollable}>{panelContent}</ScrollArea>
              </>
            }
            style={{ ...transitionStyles }}
          />
        )}
      </Transition>
    </>
  )
}

/**
 * Simple representation of a notification for use in the NotificationDrawer.
 */
const CustomNotification: FC<FormpipeNotification> = ({ id, variant, message, title, timestamp }) => {
  const [notificationStorage, setNotificationStorage] = useNotificationStorage()
  // Remove the notification from the storage
  const clearNotification = () => setNotificationStorage(notificationStorage.filter((value) => value.id !== id))
  // TODO timestamp rendering can be improved. This is just a quick and dirty implementation.
  const timestampLabel = `${new Date(timestamp).toLocaleDateString()} ${new Date(timestamp).toLocaleTimeString()}`

  return (
    <Card padding="md" withBorder={false} className={classes.notification}>
      <Stack>
        <Group justify={"space-between"}>
          <Group justify={"flex-start"} align={"flex-start"}>
            <Text>
              <Icon name={iconName(variant)} />
            </Text>
            <Group justify={"space-between"}>
              <Text size="sm" fw={700}>
                {title}
              </Text>
            </Group>
          </Group>
          <CloseButton size={"sm"} onClick={clearNotification} />
        </Group>

        <Group justify={"space-between"} align={"flex-end"}>
          {typeof message === "string" ? (
            <Text size="xs">{message}</Text>
          ) : (
            <Stack gap={"xs"}>
              {message.map((line) => (
                <Text key={line} fz={"xs"}>
                  {line}
                </Text>
              ))}
            </Stack>
          )}

          <Text size={"xs"} fw={700}>
            {timestampLabel}
          </Text>
        </Group>
      </Stack>
    </Card>
  )
}
