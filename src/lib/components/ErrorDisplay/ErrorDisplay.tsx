import { FC, ReactNode } from "react"
import { Badge, Card, Center, Group, Stack, Text, Title } from "@mantine/core"
import { Button } from "../Button/Button"
import { ErrorReference, ErrorReferenceData } from "../ErrorReference/ErrorReference"

export type ErrorDisplayProps = {
  title?: string
  message?: string
  onRetry?: () => void
  retryLabel?: string
  retrying?: boolean
  reference?: ErrorReferenceData
  logo?: ReactNode
}

/**
 * Error presentation with optional retry, branding and diagnostic details.
 * Applications decide which failures to display and own the retry lifecycle.
 *
 * @param title Error heading. Defaults to Unexpected Error Occurred.
 * @param message Explanation of the failure.
 * @param onRetry Optional callback invoked when the user requests a retry.
 * @param retryLabel Accessible retry button label. Defaults to Try again.
 * @param retrying Whether the retry action is pending.
 * @param reference Optional diagnostic reference.
 * @param logo Optional branding displayed above the error.
 */
export const ErrorDisplay: FC<ErrorDisplayProps> = ({
  title = "Unexpected Error Occurred",
  message = "An unexpected error occurred",
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  reference,
  logo,
}) => (
  <Center my={"xl"} w={"100%"} data-testid={"ErrorDisplay"}>
    <Card padding={"lg"} maw={"100%"} role={"alert"}>
      <Stack>
        {logo && <Stack align={"center"}>{logo}</Stack>}
        <Group justify={"space-between"}>
          <Title order={3}>{title}</Title>
          <Badge color={"red"}>ERROR</Badge>
        </Group>
        <Text>{message}</Text>
        {onRetry && (
          <Group>
            <Button size={"xs"} onClick={onRetry} loading={retrying} disabled={retrying}>
              {retryLabel}
            </Button>
          </Group>
        )}
        {reference && <ErrorReference reference={reference} />}
      </Stack>
    </Card>
  </Center>
)
