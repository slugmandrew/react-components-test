import { FC, ReactNode, useState } from "react"
import { InputWrapper, SegmentedControl, Stack } from "@mantine/core"
import { Title } from "components/Title/Title"

export const SegmentedControlPage: FC = () => {
  const basicData = ["React", "Angular", "Vue"]

  const [validatedValue, setValidatedValue] = useState("Approved")

  const checkError: () => ReactNode = () => {
    return validatedValue === "Rejected" ? "Rejected is not allowed" : null
  }

  return (
    <Stack maw={500}>
      <Title>SegmentedControl Showcase</Title>

      <InputWrapper label="Basic Segmented Control">
        <Stack>
          <SegmentedControl data={basicData} defaultValue="React" mt={"sm"} />
        </Stack>
      </InputWrapper>

      <InputWrapper label="Validated Segmented Control" error={checkError()}>
        <Stack>
          <SegmentedControl data={["Approved", "Pending", "Rejected"]} value={validatedValue} onChange={setValidatedValue} defaultValue="Approved" mt={"sm"} />
        </Stack>
      </InputWrapper>

      <InputWrapper label="Required Segmented Control" required>
        <Stack>
          <SegmentedControl data={["Email", "Phone"]} defaultValue="Email" mt={"sm"} />
        </Stack>
      </InputWrapper>

      <InputWrapper label="Disabled Segmented Control">
        <Stack>
          <SegmentedControl data={["Enabled", "Disabled"]} defaultValue="Enabled" disabled mt={"sm"} />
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
    </Stack>
  )
}
