import { FC, ReactNode, useState } from "react"
import { InputWrapper, SegmentedControl, Stack } from "@mantine/core"
import { Page } from "components/Page/Page"

export const SegmentedControlPage: FC = () => {
  const basicData = ["React", "Angular", "Vue"]

  const [validatedValue, setValidatedValue] = useState("Approved")

  const checkError: () => ReactNode = () => {
    return validatedValue === "Rejected" ? "Rejected is not allowed" : null
  }

  return (
    <Page
      header={{
        title: "SegmentedControl Showcase",
        highlight: "SegmentedControl",
        description: "This is a showcase of the segmented control.",
      }}>
      <InputWrapper label="Basic Segmented Control">
        <Stack>
          <SegmentedControl data={basicData} defaultValue="React" mt={"sm"} />
        </Stack>
      </InputWrapper>

      <InputWrapper label="Validated Segmented Control" error={checkError()}>
        <Stack>
          <SegmentedControl data={["Approved", "Pending", "Rejected"]} value={validatedValue} onChange={setValidatedValue} mt={"sm"} />
        </Stack>
      </InputWrapper>

      <InputWrapper label="Disabled Segmented Control">
        <Stack>
          <SegmentedControl data={["Enabled", "Disabled"]} disabled mt={"sm"} />
        </Stack>
      </InputWrapper>

      <InputWrapper label="Option Disabled Segmented Control">
        <Stack>
          <SegmentedControl
            data={[
              { label: "Daily", value: "daily" },
              { label: "Weekly", value: "weekly", disabled: true },
              { label: "Monthly", value: "monthly" },
            ]}
            defaultValue="daily"
            mt={"sm"}
          />
        </Stack>
      </InputWrapper>
    </Page>
  )
}
