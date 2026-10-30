import { FC } from "react"
import { Stack } from "@mantine/core"
import { Page } from "components/Page/Page"
import { LoadingSpinner } from "components/LoadingSpinner/LoadingSpinner"

/**
 * Interactive showcase for LoadingSpinner and its exported test object.
 */
export const LoadingSpinnerPage: FC = () => {
  return (
    <Page header={{ title: "LoadingSpinner Showcase", description: "This page showcases the LoadingSpinner component.", highlight: "LoadingSpinner" }}>
      <Stack>
        <LoadingSpinner />
      </Stack>
    </Page>
  )
}
