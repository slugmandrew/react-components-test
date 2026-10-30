import { FC, useState } from "react"
import { Stack, Text } from "@mantine/core"
import { Button } from "components/Button/Button"
import { Page } from "components/Page/Page"
import { AppStatus } from "components/AppStatus/AppStatus"

/**
 * Interactive showcase for AppStatus and its exported test object.
 */
export const AppStatusPage: FC = () => {
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)

  return (
    <Page header={{ title: "AppStatus Showcase", description: "This page showcases the AppStatus component.", highlight: "AppStatus" }}>
      <Stack>
        <Button
          onClick={() => {
            setMessage("")
            setLoading(true)
          }}>
          Start loading
        </Button>
        <Text data-testid={"Showcase-Result"}>{message}</Text>
        <AppStatus
          error={!loading}
          message={loading ? "Starting example" : "Connection failed"}
          onRetry={loading ? undefined : () => setMessage("Reconnect requested")}
          timeoutMs={100}
          onTimeout={() => setMessage("Startup timeout")}
        />
      </Stack>
    </Page>
  )
}
