import { Group, Notification, SegmentedControl, Stack } from "@mantine/core"
import { useState } from "react"
import { FormpipeNotificationVariant } from "../global/types"
import { useToast } from "../lib/hooks/useToast"
import { Page } from "../lib/components/Page/Page"
import { Button } from "../lib/components/Button/Button"

const NotificationsSystem = () => {
  const [category, setCategory] = useState<FormpipeNotificationVariant>("info")

  const [visible1, setVisible1] = useState(false)
  const [visible2, setVisible2] = useState(false)

  const { toast } = useToast()

  return (
    <Page
      header={{
        title: "Notifications System",
        description: "Explore notification messages, loading states, and progress updates.",
        highlight: "Notifications",
      }}>
      <Stack align={"flex-start"}>
        {visible1 && (
          <Notification style={{ position: "absolute", zIndex: 999, top: "2rem" }} title={"Page Instructions"} onClose={() => setVisible1(false)}>
            This uses the same component as the buttons below, but places it manually on the page.
          </Notification>
        )}
        {visible2 && (
          <Notification title={"Inline Usage"} onClose={() => setVisible2(false)}>
            This uses the same component as the buttons below, but places it manually on the page.
          </Notification>
        )}
        <SegmentedControl
          value={category}
          onChange={(value) => setCategory(value as FormpipeNotificationVariant)}
          data={[
            { value: "info", label: "🟣 Info" },
            { value: "error", label: "🔴 Error" },
            { value: "success", label: "🟢 Success" },
          ]}
        />

        <Button
          variant={"filled"}
          onClick={() => {
            toast({
              id: `${category}-some-id`,
              variant: category,
              message: `This is a ${category} notification sent at ${new Date().toLocaleTimeString()}`,
              title: "Loading some data...",
              loading: true,
              timestamp: Date.now(),
            })
          }}>
          {`Send Loading (${category})`}
        </Button>
        <Group>
          <Button
            variant={"filled"}
            onClick={() => {
              toast({
                id: `${category}-some-id`,
                variant: category,
                message: `This is a ${category} notification sent at ${new Date().toLocaleTimeString()}`,
                title: "Something is happening...",
                progress: 10,
                timestamp: Date.now(),
              })
            }}>
            {`Send 10% (${category})`}
          </Button>
          <Button
            variant={"filled"}
            onClick={() => {
              toast({
                id: `${category}-some-id`,
                variant: category,
                message: `This is a ${category} notification sent at ${new Date().toLocaleTimeString()}`,
                title: "Something is happening...",
                progress: 30,
                timestamp: Date.now(),
              })
            }}>
            {`Send 30% (${category})`}
          </Button>
          <Button
            variant={"filled"}
            onClick={() => {
              toast({
                id: `${category}-some-id`,
                variant: category,
                message: `This is a ${category} notification sent at ${new Date().toLocaleTimeString()}`,
                title: "Something is happening...",
                progress: 70,
                timestamp: Date.now(),
              })
            }}>
            {`Send 70% (${category})`}
          </Button>
          <Button
            variant={"filled"}
            onClick={() => {
              toast({
                id: `${category}-some-id`,
                variant: category,
                message: `This is a ${category} notification sent at ${new Date().toLocaleTimeString()}`,
                title: "Something is happening...",
                progress: 100,
                timestamp: Date.now(),
              })
            }}>
            {`Send 100% (${category})`}
          </Button>
          <Button
            variant={"filled"}
            onClick={() => {
              toast({
                id: `${category}-multiple-id`,
                variant: category,
                message: [`This is a ${category} notification sent at ${new Date().toLocaleTimeString()}`, "and this is a second line"],
                title: "Multiple Lines!",
                timestamp: Date.now(),
              })
            }}>
            {`Send array (${category})`}
          </Button>
          <Button
            variant={"filled"}
            onClick={() => {
              toast({
                id: `${category}-short-id`,
                variant: category,
                message: `Short message`,
                title: "Short Alert...",
                timestamp: Date.now(),
              })
            }}>
            {`Send short message (${category})`}
          </Button>
        </Group>
      </Stack>
    </Page>
  )
}

export default NotificationsSystem
