import { ButtonGroup } from "@mantine/core"
import { Button } from "../Button/Button"
import { FormpipeIcon } from "../../../global/types"

export type ToggleButtonOption<T extends string> = {
  value: T
  label: string
  icon?: FormpipeIcon
  disabled?: boolean
}

export type ToggleButtonsProps<T extends string> = {
  value: T
  options: readonly ToggleButtonOption<T>[]
  onChange: (value: T) => void
  label: string
  disabled?: boolean
}

/**
 * Controlled option-button group with an accessible pressed state. The selected option is disabled.
 *
 * @param value Currently selected option value.
 * @param options Available option values, labels, icons and disabled states.
 * @param onChange Callback receiving the next selected value.
 * @param label Accessible group label.
 * @param disabled Whether all option buttons are disabled.
 */
export const ToggleButtons = <T extends string>({ value, options, onChange, label, disabled = false }: ToggleButtonsProps<T>) => (
  <ButtonGroup aria-label={label} data-testid={"ToggleButtons"}>
    {options.map((option) => (
      <Button
        key={option.value}
        size={"sm"}
        variant={value === option.value ? "filled" : "outline"}
        leftIcon={option.icon}
        aria-pressed={value === option.value}
        disabled={disabled || option.disabled || value === option.value}
        onClick={() => {
          if (value !== option.value) onChange(option.value)
        }}>
        {option.label}
      </Button>
    ))}
  </ButtonGroup>
)
