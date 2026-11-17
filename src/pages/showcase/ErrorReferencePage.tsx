import { FC } from "react"
import { Stack } from "@mantine/core"
import { Page } from "components/Page/Page"
import { ErrorReference } from "components/ErrorReference/ErrorReference"

/**
 * Interactive showcase for ErrorReference and its exported test object.
 */
export const ErrorReferencePage: FC = () => {
  return (
    <Page header={{ title: "ErrorReference Showcase", description: "This page showcases the ErrorReference component.", highlight: "ErrorReference" }}>
      <Stack>
        <ErrorReference reference={{ location: "showcase", message: "Synthetic failure", timestamp: "2026-01-01T00:00:00.000Z", status: 500 }} />
      </Stack>
    </Page>
  )
}
