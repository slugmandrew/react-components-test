'use client'

import { ChangeEvent, FC } from "react"
import { Checkbox as MantineCheckbox } from "@mantine/core"
import classes from './Checkbox.module.css'

/** These to be moved to API when available */
export type FormpipeColor =
  | "primary"
  | "secondary"
  | "navy"
  | "blue"
  | "teal"
  | "green"
  | "yellow"
  | "orange"
  | "red"
  | "pink"
  | "gray"
  | "dark"
type FormpipeSize = 'xs' | 'md' | 'lg' | 'xl' | string

type CheckboxProps = {
  color?: FormpipeColor,
  size?: FormpipeSize,
  label?: string,
  labelPosition?: 'left' | 'right'
  description?: string,
  error?: string,
  checked?: boolean,
  indeterminate?: boolean,
  onChange?: (value: boolean) => void
}

/**
 * Checkbox
 *
 * @param color - checkbox background color
 * @param size - size of checkbox
 * @param label - label text for checkbox
 * @param labelPosition - label text position for checkbox
 * @param description - description text for checkbox
 * @param error - error message text for checkbox
 * @param checked - checked state of input
 * @param interdeterminate - checkbox state indeterminate
 * @param onChange - on checkbox input state change
 */
export const Checkbox: FC<CheckboxProps> = ({
  color = 'secondary',
  size = '10px',
  label,
  labelPosition = 'right',
  description,
  error,
  checked = false,
  indeterminate = false,
  onChange,
}) => {
  /**
   * Callback handler for checkbox change events
   * @param event checkbox change event
   */
  const onChangeHandler = (event: ChangeEvent<HTMLInputElement>) => {
    onChange && onChange(event.target.checked)
  }

  return <MantineCheckbox
    color={color}
    size={size}
    checked={checked}
    indeterminate={indeterminate}
    onChange={onChangeHandler}
    label={label}
    labelPosition={labelPosition}
    description={description}
    error={error}
    classNames={{ input: classes.checkboxInput }}
  />
}
