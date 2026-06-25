import { FC, useState } from "react"
import { NumberInput, PasswordInput, Stack, TextInput } from "@mantine/core"
import { DateInput, TimeInput } from "@mantine/dates"
import { Page } from "components/Page/Page"

export const InputPage: FC = () => {
  const [textValue, setTextValue] = useState<string>("")
  const [numberValue, setNumberValue] = useState<number | undefined>(undefined)
  const [dateValue, setDateValue] = useState<string | null>(null)
  const [timeValue, setTimeValue] = useState<string>("")
  const [passwordValue, setPasswordValue] = useState<string>("")

  return (
    <Page
      header={{
        title: "Input Showcase",
        highlight: "Input",
        description: "This page showcases various input components.",
      }}>
      <TextInput
        label={"Text Input"}
        value={textValue}
        onChange={(event) => setTextValue(event.currentTarget.value)}
        error={textValue.startsWith("Z") ? "Can not start with Z" : null}
      />
      <NumberInput
        label={"Number Input"}
        value={numberValue}
        onChange={(value) => setNumberValue(value as number)}
        error={numberValue === 0 ? "Can not be zero" : null}
      />
      <DateInput
        label={"Date Input"}
        value={dateValue}
        onChange={(value) => setDateValue(value)}
        // Mantine 8+ DateInput emits ISO date strings ("YYYY-MM-DD"); these compare lexicographically.
        // Warning: This test will self-destruct in 2030!
        error={dateValue && dateValue > "2030-01-01" ? "Can not be later than 2030" : null}
      />
      <TimeInput
        label={"Time Input"}
        value={timeValue}
        onChange={(event) => setTimeValue(event.currentTarget.value)}
        error={timeValue && timeValue < "09:00" ? "Time must be after 09:00" : null}
      />
      <PasswordInput
        label={"Password Input"}
        value={passwordValue}
        onChange={(event) => setPasswordValue(event.currentTarget.value)}
        error={passwordValue.length > 0 && passwordValue.length < 8 ? "Password must be at least 8 characters" : null}
      />
      {/* Boolean `error` flags the field invalid (aria-invalid="true") without rendering an error
          message — Mantine 9 only emits aria-invalid when error is truthy. */}
      <TextInput label={"Required Input"} required error />
      <TextInput label={"Disabled Input"} disabled />
    </Page>
  )
}
