import { FC, useEffect, useRef } from "react"
import { CopyButton, TextInput } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"

type CopyIconProps = {
  copied: boolean
  copy: () => void
  value: string
  autoCopy: boolean
}

/** Copy action that attempts automatic copying only once, when a non-empty value arrives. */
const CopyIcon: FC<CopyIconProps> = ({ copied, copy, value, autoCopy }) => {
  const hasCopiedRef = useRef<boolean>(false)

  useEffect(() => {
    if (!autoCopy) return
    if (!value) return
    if (hasCopiedRef.current) return

    hasCopiedRef.current = true
    copy()
  }, [autoCopy, copy, value])

  return (
    <ActionIcon
      aria-label={copied ? "Text copied" : "Copy text"}
      tooltip={copied ? "Copied" : "Copy text"}
      variant={copied ? "filled" : "subtle"}
      onClick={copy}
      size={"sm"}
      icon={copied ? "check" : "copy"}
    />
  )
}

export type CopyableTextInputProps = {
  label: string
  value: string
  autoCopy?: boolean
}

/**
 * Read-only text field with clipboard copying and two-second copied feedback.
 * @param label - Accessible field label.
 * @param value - Text displayed and copied, including updates from the parent.
 * @param autoCopy - Attempt to copy the first non-empty value once per mount. Defaults to false.
 * Automatic copying requires browser clipboard permission and may require a user gesture.
 */
export const CopyableTextInput: FC<CopyableTextInputProps> = ({ label, value, autoCopy = false }) => {
  return (
    <TextInput
      label={label}
      value={value}
      readOnly
      rightSection={
        <CopyButton value={value} timeout={2000}>
          {({ copied, copy }) => <CopyIcon copied={copied} copy={copy} value={value} autoCopy={autoCopy} />}
        </CopyButton>
      }
    />
  )
}
