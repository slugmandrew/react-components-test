import { Checkbox, Group, Text } from "@mantine/core"
import { FC, forwardRef, useEffect, useState } from "react"
import classes from "./CheckboxCard.module.css"

export type CheckboxCardProps = {
  label: string
  description?: string
  checked?: boolean
  defaultChecked?: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
  modified?: boolean
  width?: number
}

/**
 * CheckboxCard component that performs a simple toggle action.
 * Does not contain indeterminate state, as that is not its purpose.
 */
export const CheckboxCard: FC<CheckboxCardProps> = forwardRef<HTMLInputElement, CheckboxCardProps>(
  ({ checked = false, defaultChecked, label, description, disabled, modified, onChange }, ref) => {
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
      <Checkbox.Card
        h={"100%"}
        mod={{ modified }}
        className={classes.root}
        checked={isChecked}
        onClick={() => handleChange(!isChecked)}
        disabled={disabled}
        aria-label={name}>
        <Group wrap="nowrap" align="center">
          <Checkbox ref={ref} checked={isChecked} onChange={() => handleChange(!isChecked)} disabled={disabled} onClick={() => handleChange(!isChecked)} />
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
