import React, { FC, useState } from "react"
import { Card, Center, CloseButton, Divider, Group, Indicator, Popover, Progress, Stack, Text } from "@mantine/core"
import { useLocalStorage } from "@mantine/hooks"
import { FormpipeIcon, FormpipeNotification } from "../../../global/types"
import { Icon } from "../Icon/Icon"
import { ActionIcon } from "../ActionIcon/ActionIcon"

const CustomNotification: FC<FormpipeNotification> = ({ id, variant, message, title, timestamp }) => {
  const [storedNotifications, setStoredNotifications] = useLocalStorage<FormpipeNotification[]>({
    key: "formpipe-notifications",
    defaultValue: [],
  })

  function clearNotification() {
    setStoredNotifications(storedNotifications.filter((value) => value.id !== id))
  }

  const iconName: FormpipeIcon = variant === "error" ? "message-exclamation" : variant === "success" ? "message-check" : "message-dots"

  // TODO timestamp rendering can be improved. This is just a quick and dirty implementation.
  const timestampLabel = `${new Date(timestamp).toLocaleDateString()} at ${new Date(timestamp).toLocaleTimeString()}`

  // TODO this styling can be improved. This is just a quick and dirty implementation.
  return (
    <Card padding="xs" withBorder={false}>
      <Group justify={"space-between"}>
        <Group justify={"space-between"}>
          <Text>
            <Icon name={iconName} />
          </Text>
          <Stack gap={"xs"}>
            <Text size="sm" fw={700}>
              {title}
            </Text>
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
          </Stack>
        </Group>
        <CloseButton size={"sm"} onClick={clearNotification} />
      </Group>
      <Group justify={"flex-end"}>
        <Text size={"xs"} c={""}>
          {timestampLabel}
        </Text>
      </Group>
    </Card>
  )
}

export const NotificationDrawer: FC = () => {
  const [opened, setOpened] = useState(true)

  const [storedNotifications, setStoredNotifications] = useLocalStorage<FormpipeNotification[]>({
    key: "formpipe-notifications",
    defaultValue: [],
  })

  return (
    <>
      <Popover opened={opened} onChange={setOpened} withArrow arrowSize={12} width={"25rem"}>
        <Popover.Target>
          <div>
            <Indicator size={6} offset={7} position="top-end" color="primary.6" disabled={storedNotifications.length === 0}>
              <ActionIcon variant="subtle" aria-label="Notification Drawer" icon={"bell"} onClick={() => setOpened(!opened)} />
            </Indicator>
          </div>
        </Popover.Target>
        <Popover.Dropdown p={"sm"}>
          {storedNotifications.length > 0 ? (
            <Stack gap="xs">
              {storedNotifications
                .filter((value) => !value.loading && !value.progress)
                .reverse()
                .map((notification) => {
                  console.log("storedNotifications", storedNotifications)
                  return <CustomNotification {...notification} />
                })}
            </Stack>
          ) : (
            <Center p={"xl"}>
              <Text fw={700}>No notifications 🌞</Text>
            </Center>
          )}
        </Popover.Dropdown>
      </Popover>
    </>
  )
}
