import { FC, useState } from "react"
import { DatePickerInput } from "@mantine/dates"
import { Page } from "components/Page/Page"

const isDate = (date: Date | null, year: number, month: number, day: number) => {
  return date?.getFullYear() === year && date.getMonth() === month && date.getDate() === day
}

export const DatePickerPage: FC = () => {
  const [validatedDate, setValidatedDate] = useState<Date | null>(null)

  return (
    <Page
      header={{
        title: "DatePicker Showcase",
        description: "This is a showcase of the DatePicker component",
        highlight: "DatePicker",
      }}>
      <DatePickerInput label="Date Picker One" placeholder="Pick value from date picker one" defaultDate={new Date("2025-12-01")} clearable />
      <DatePickerInput
        aria-label="Pick value from date picker two"
        placeholder="Pick value from date picker two"
        defaultDate={new Date("2025-12-01")}
        clearable
      />
      <DatePickerInput
        label="Date Picker With Validation"
        placeholder="Pick a valid date"
        value={validatedDate}
        onChange={setValidatedDate}
        defaultDate={new Date("2025-12-01")}
        clearable
        error={isDate(validatedDate, 2025, 11, 25) ? "Date is unavailable" : null}
      />
      <DatePickerInput label="Disabled Date Picker" value={new Date("2025-12-25")} disabled />
    </Page>
  )
}
