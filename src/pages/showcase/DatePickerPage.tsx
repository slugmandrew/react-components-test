import { FC, useState } from "react"
import { DatePickerInput, DateTimePicker } from "@mantine/dates"
import { Page } from "components/Page/Page"

const defaultDate = "2025-12-01"
const unavailableDate = "2025-12-25"

export const DatePickerPage: FC = () => {
  const [validatedDate, setValidatedDate] = useState<string | null>(null)

  return (
    <Page
      header={{
        title: "DatePicker Showcase",
        description: "This is a showcase of the DatePicker component",
        highlight: "DatePicker",
      }}>
      <DatePickerInput label="Date Picker One" placeholder="Pick value from date picker one" defaultDate={defaultDate} clearable />
      <DatePickerInput aria-label="Pick value from date picker two" placeholder="Pick value from date picker two" defaultDate={defaultDate} clearable />
      <DatePickerInput
        label="Date Picker With Validation"
        placeholder="Pick a valid date"
        value={validatedDate}
        onChange={setValidatedDate}
        defaultDate={defaultDate}
        clearable
        error={validatedDate === unavailableDate ? "Date is unavailable" : null}
      />
      <DateTimePicker label="Date Time Picker" defaultValue={`${defaultDate} 09:00`} withSeconds />
      <DatePickerInput label="Disabled Date Picker" value={unavailableDate} disabled />
    </Page>
  )
}
