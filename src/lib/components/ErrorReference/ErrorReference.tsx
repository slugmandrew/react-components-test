import { FC, useMemo } from "react"
import { Stack, Text } from "@mantine/core"
import { CopyableTextInput } from "../CopyableTextInput/CopyableTextInput"

export type ErrorReferenceData = {
  location?: string
  message: string
  timestamp: string
  status?: number
}

export type ErrorReferenceProps = {
  reference: ErrorReferenceData
  label?: string
}

/**
 * Encodes only the documented diagnostic fields; never serialises an error or transport object.
 */
export function serialiseErrorReference(reference: ErrorReferenceData): string {
  const json = JSON.stringify({
    location: reference.location,
    message: reference.message,
    timestamp: reference.timestamp,
    status: reference.status,
  })
  return btoa(Array.from(new TextEncoder().encode(json), (byte) => String.fromCharCode(byte)).join(""))
}

/**
 * Copyable diagnostic reference. The application owns message redaction and a stable timestamp.
 *
 * @param reference Explicit diagnostic fields to encode and display.
 * @param label Accessible input label. Defaults to Error Reference.
 */
export const ErrorReference: FC<ErrorReferenceProps> = ({ reference, label = "Error Reference" }) => {
  const value = useMemo(() => serialiseErrorReference(reference), [reference.location, reference.message, reference.timestamp, reference.status])

  return (
    <Stack data-testid={"ErrorReference"}>
      <Text>If this error reoccurs and you wish to report it as a bug, please include the error reference:</Text>
      <CopyableTextInput label={label} value={value} />
    </Stack>
  )
}
