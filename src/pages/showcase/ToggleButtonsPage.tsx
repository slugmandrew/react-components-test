import { FC, useState } from "react"
import { Stack } from "@mantine/core"
import { Page } from "components/Page/Page"
import { ToggleButtons } from "components/ToggleButtons/ToggleButtons"

/**
 * Interactive showcase for ToggleButtons and its exported test object.
 */
export const ToggleButtonsPage: FC = () => {
  const [view, setView] = useState("grid")

  return (
    <Page header={{ title: "ToggleButtons Showcase", description: "This page showcases the ToggleButtons component.", highlight: "ToggleButtons" }}>
      <Stack>
        <ToggleButtons
          label={"View"}
          value={view}
          onChange={setView}
          options={[
            { value: "grid", label: "Grid" },
            { value: "list", label: "List" },
          ]}
        />
      </Stack>
    </Page>
  )
}
