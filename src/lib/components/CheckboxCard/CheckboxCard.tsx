import { Checkbox, Group, Text } from "@mantine/core"
import { FC, forwardRef, useEffect, useState } from "react"
import classes from "./CheckboxCard.module.css"

type CheckboxCardProps = {
  label: string
  description?: string
  checked?: boolean
  defaultChecked?: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
}

/**
 * CheckboxCard component that performs a simple toggle action.
 * Does not contain indeterminate state, as that is not its purpose.
 */
export const CheckboxCard: FC<CheckboxCardProps> = forwardRef<HTMLInputElement, CheckboxCardProps>(
  ({ checked = false, defaultChecked, label, description, disabled, onChange }, ref) => {
    const [isChecked, setIsChecked] = useState(defaultChecked ?? checked)

    useEffect(() => {
      setIsChecked(checked)
    }, [checked])

    // name to link the label to the checkbox
    const name = `${label}-CheckboxCard`

    const handleChange = (value: boolean) => {
      setIsChecked(value)
      onChange(value)
    }

    return (
      <Checkbox.Card className={classes.root} checked={isChecked} onClick={() => handleChange(!isChecked)} disabled={disabled} data-disabled={disabled}>
        <Group wrap="nowrap" align="center">
          <Checkbox
            ref={ref}
            checked={isChecked}
            onChange={(event) => {
              console.log("CheckboxCard onChange event:", event)
              handleChange(event.currentTarget.checked)
            }}
            disabled={disabled}
          />
          <div>
            <label htmlFor={name} className={classes.label}>
              {label}
            </label>
            <Text className={classes.description}>{description}</Text>
          </div>
        </Group>
      </Checkbox.Card>
    )
  },
)
