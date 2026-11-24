import { ButtonGroup } from "@mantine/core"
import { Button } from "../Button/Button"
import { FormpipeIcon, FormpipeSize } from "../../../global/types"

export type ToggleButtonOption<T extends string> = {
  value: T
  label: string
  icon?: FormpipeIcon
}

export type ToggleButtonsProps<T extends string> = {
  value: T
  options: readonly ToggleButtonOption<T>[]
  onChange: (value: T) => void
  label: string
  size?: FormpipeSize
  fullWidth?: boolean
}

/**
 * Controlled option-button group with an accessible pressed state. The selected option is disabled.
 *
 * @param value Currently selected option value.
 * @param options Available option values, labels, icons and disabled states.
 * @param onChange Callback receiving the next selected value.
 * @param label Accessible group label.
 * @param size Button size. Defaults to "sm".
 */
export const ToggleButtons = <T extends string>({ value, options, onChange, label, size = "sm", fullWidth = false }: ToggleButtonsProps<T>) => (
  <ButtonGroup aria-label={label} data-testid={`ToggleButtons-${label}`}>
    {options.map((option) => (
      <Button
        key={option.value}
        size={size}
        fullWidth={fullWidth}
        variant={value === option.value ? "filled" : "outline"}
        leftIcon={option.icon}
        aria-pressed={value === option.value}
        onClick={() => {
          if (value !== option.value) onChange(option.value)
        }}>
        {option.label}
      </Button>
    ))}
  </ButtonGroup>
)
