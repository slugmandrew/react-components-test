import { FC, useState } from "react"
import { Stack, Text } from "@mantine/core"
import { Page } from "components/Page/Page"
import { ErrorDisplay } from "components/ErrorDisplay/ErrorDisplay"

/**
 * Interactive showcase for ErrorDisplay and its exported test object.
 */
export const ErrorDisplayPage: FC = () => {
  const [retryCount, setRetryCount] = useState(0)

  return (
    <Page header={{ title: "ErrorDisplay Showcase", description: "This page showcases the ErrorDisplay component.", highlight: "ErrorDisplay" }}>
      <Stack>
        <ErrorDisplay
          reference={{ location: "showcase", message: "Synthetic failure", timestamp: "2026-01-01T00:00:00.000Z", status: 500 }}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
        <Text>Retries: {retryCount}</Text>
      </Stack>
    </Page>
  )
}
