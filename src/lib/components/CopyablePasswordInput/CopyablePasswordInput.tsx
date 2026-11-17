import { FC } from "react"
import { CopyButton, Group, PasswordInput } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"
import { useDisclosure } from "@mantine/hooks"

export type CopyablePasswordInputProps = {
  label: string
  description?: string
  value: string
  onChange?: (value: string) => void
  visibleOnRender?: boolean
  error?: string
  required?: boolean
  userGeneratedSecret?: boolean
  onRegenerateSecret?: () => void
}

/**
 * Controlled password field with reveal, clipboard copying and optional regeneration.
 * Copying always uses the underlying value, even while obscured; feedback lasts two seconds.
 * @param label - Accessible field label.
 * @param description - Optional help text.
 * @param value - Password displayed and copied.
 * @param onChange - Receives the new string when userGeneratedSecret enables editing.
 * @param visibleOnRender - Initial visibility, default false; later changes do not reset visibility.
 * @param error - Validation message.
 * @param required - Mark the input as required.
 * @param userGeneratedSecret - Enable editing; otherwise the field is read-only. Defaults to false.
 * @param onRegenerateSecret - Show a regeneration action when editing is enabled. The parent must update value.
 */
export const CopyablePasswordInput: FC<CopyablePasswordInputProps> = ({
  label,
  description,
  value,
  onChange,
  visibleOnRender,
  error,
  required,
  userGeneratedSecret,
  onRegenerateSecret,
}) => {
  const [visible, { toggle }] = useDisclosure(visibleOnRender)
  return (
    <PasswordInput
      required={required}
      label={label}
      description={description}
      value={value}
      onChange={userGeneratedSecret ? (event) => onChange?.(event.currentTarget.value) : undefined}
      readOnly={!userGeneratedSecret}
      visible={visible}
      error={error}
      rightSection={
        <Group gap={"sm"}>
          <ActionIcon
            aria-label={visible ? "Hide password" : "Show password"}
            tooltip={visible ? "Hide password" : "Show password"}
            icon={visible ? "eye-slash" : "eye"}
            onClick={toggle}
            variant={"subtle"}
            size={"sm"}
          />
          <CopyButton value={value} timeout={2000}>
            {({ copied, copy }) => (
              <ActionIcon
                aria-label={copied ? "Password copied" : "Copy password"}
                tooltip={copied ? "Copied" : "Copy password"}
                variant={copied ? "filled" : "subtle"}
                onClick={copy}
                size={"sm"}
                icon={copied ? "check" : "copy"}
              />
            )}
          </CopyButton>
          {userGeneratedSecret && onRegenerateSecret && (
            <ActionIcon
              aria-label={"Regenerate client secret"}
              tooltip={"Regenerate client secret"}
              icon={"arrow-rotate-left"}
              onClick={onRegenerateSecret}
              variant={"subtle"}
              size={"sm"}
            />
          )}
        </Group>
      }
      rightSectionWidth={userGeneratedSecret && onRegenerateSecret ? 110 : 70}
    />
  )
}
