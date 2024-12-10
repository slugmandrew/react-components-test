import { Group, Notification, SegmentedControl, Stack } from "@mantine/core"
import { Button } from "lib/components/Button/Button"
import { useState } from "react"
import { FormpipeNotificationVariant } from "global/types"
import { useToast } from "lib/hooks/useToast"
import { Title } from "lib/components/Title/Title"

const NotificationsSystem = () => {
  const [category, setCategory] = useState<FormpipeNotificationVariant>("info")

  const [visible1, setVisible1] = useState(false)
  const [visible2, setVisible2] = useState(false)

  const { toast } = useToast()

  function validateFileSim() {
    toast({
      id: `test-toast`,
      variant: "info",
      message: `Validating file`,
      title: "Please wait...",
      loading: true,
      timestamp: Date.now(),
    })

    setTimeout(() => {
      console.log("Set Timeout Triggered")
      toast({
        id: `test-toast`,
        variant: "success",
        message: `File successfully validated`,
        title: "Success",
        timestamp: Date.now(),
      })
    }, 3000)
  }

  return (
    <Stack align={"flex-start"}>
      {visible1 && (
        <Notification style={{ position: "absolute", zIndex: 999, top: "2rem" }} title={"Page Instructions"} onClose={() => setVisible1(false)}>
          This uses the same component as the buttons below, but places it manually on the page.
        </Notification>
      )}
      <Title subtitle>Notifications System</Title>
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
      <Button
        variant={"filled"}
        onClick={() => validateFileSim()}>
        Delete Session Sim
      </Button>

      <Group>

      </Group>
    </Stack>


  )
}

export default NotificationsSystem
