import { FC, useState } from "react"
import { Stack, Text, TextInput } from "@mantine/core"
import { Page } from "components/Page/Page"
import { QuickNavigation } from "components/QuickNavigation/QuickNavigation"
import { Icon } from "components/Icon/Icon"
import { createSpotlight } from "@mantine/spotlight"

/**
 * Interactive showcase for QuickNavigation and its exported test object.
 */
export const QuickNavigationPage: FC = () => {
  const [message, setMessage] = useState("")
  const [[store, spotlight]] = useState(() => createSpotlight())

  return (
    <Page header={{ title: "QuickNavigation Showcase", description: "This page showcases the QuickNavigation component.", highlight: "QuickNavigation" }}>
      <Stack>
        <Text data-testid={"Showcase-Result"}>{message}</Text>
        <TextInput
          placeholder={"Search (Ctrl + K)"}
          aria-label={"Search"}
          size={"sm"}
          variant={"filled"}
          w={300}
          maw={"100%"}
          onClick={spotlight.open}
          onKeyDown={(event) => {
            if (event.key !== "Tab") {
              event.preventDefault()
              spotlight.open()
            }
          }}
        />
        <QuickNavigation
          store={store}
          actions={[
            {
              group: "Pages",
              actions: [
                { id: "settings", label: "Settings", leftSection: <Icon name={"gears"} size={"lg"} />, onClick: () => setMessage("Settings selected") },
                {
                  id: "dashboard",
                  label: "Dashboard",
                  leftSection: <Icon name={"house-chimney"} size={"lg"} />,
                  onClick: () => setMessage("Dashboard selected"),
                },
              ],
            },
          ]}
        />
      </Stack>
    </Page>
  )
}
