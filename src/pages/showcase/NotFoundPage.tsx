import { FC } from "react"
import { Stack } from "@mantine/core"
import { Page } from "components/Page/Page"
import { NotFound } from "components/NotFound/NotFound"

/**
 * Interactive showcase for NotFound and its exported test object.
 */
export const NotFoundPage: FC = () => {
  return (
    <Page header={{ title: "NotFound Showcase", description: "This page showcases the NotFound component.", highlight: "NotFound" }}>
      <Stack>
        <NotFound level={"object"} />
      </Stack>
    </Page>
  )
}
