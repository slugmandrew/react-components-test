import { Control, FieldErrors, FieldValues, Path, RegisterOptions, UseFormRegister } from "react-hook-form"
import { TextInput } from "@mantine/core"

type WrappedTextInputProps<T extends FieldValues> = {
  register: UseFormRegister<T>
  options?: RegisterOptions<T>
  control: Control<T>
  errors: FieldErrors<T>
  name: Path<T>
  label: string
}

export const WrappedTextInput = <T extends FieldValues>({ register, options, control, errors, name, label, ...rest }: WrappedTextInputProps<T>) => {
  let error = errors[name]?.message as string
  return <TextInput label={label} {...register(name, options)} error={error} {...rest} />
}
