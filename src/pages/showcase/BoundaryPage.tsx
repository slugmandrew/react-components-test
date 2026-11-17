import { FC, useState } from "react"
import { Stack, Text } from "@mantine/core"
import { Page } from "components/Page/Page"
import { Boundary } from "components/Boundary/Boundary"
import { Button } from "components/Button/Button"

function Result({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Synthetic failure")
  return <Text>Boundary content ready</Text>
}

/**
 * Interactive showcase for Boundary and its exported test object.
 */
export const BoundaryPage: FC = () => {
  const [broken, setBroken] = useState(false)

  return (
    <Page header={{ title: "Boundary Showcase", description: "This page showcases the Boundary component.", highlight: "Boundary" }}>
      <Stack>
        <Button onClick={() => setBroken(true)}>Break content</Button>
        <Boundary onReset={() => setBroken(false)}>
          <Result broken={broken} />
        </Boundary>
      </Stack>
    </Page>
  )
}
