import { FC, useState } from "react"
import { Stack, Text } from "@mantine/core"
import { Page } from "components/Page/Page"
import { SuspenseSpinner } from "components/SuspenseSpinner/SuspenseSpinner"
import { Button } from "components/Button/Button"

/**
 * Interactive showcase for SuspenseSpinner and its exported test object.
 */
export const SuspenseSpinnerPage: FC = () => {
  const [loading, setLoading] = useState(false)
  const [asyncContent] = useState(() => {
    let ready = false
    let resolve!: () => void
    const promise = new Promise<void>((done) => {
      resolve = done
    })
    return {
      complete: () => {
        ready = true
        resolve()
      },
      Content: () => {
        if (!ready) throw promise
        return <Text>Async content ready</Text>
      },
    }
  })

  return (
    <Page header={{ title: "SuspenseSpinner Showcase", description: "This page showcases the SuspenseSpinner component.", highlight: "SuspenseSpinner" }}>
      <Stack>
        <Button onClick={() => setLoading(true)}>Start loading</Button>
        <Button onClick={asyncContent.complete}>Complete loading</Button>
        {loading && (
          <SuspenseSpinner>
            <asyncContent.Content />
          </SuspenseSpinner>
        )}
      </Stack>
    </Page>
  )
}
