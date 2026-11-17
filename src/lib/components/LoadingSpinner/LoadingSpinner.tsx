import { FC } from "react"
import { Loader, MantineColor, Stack } from "@mantine/core"

export type LoadingSpinnerProps = {
  color?: MantineColor
  label?: string
}

/**
 * Centred loading indicator with an accessible status label.
 *
 * @param color Loader colour. Defaults to petroleum.
 * @param label Accessible loading message. Defaults to Loading content.
 */
export const LoadingSpinner: FC<LoadingSpinnerProps> = ({ color = "petroleum", label = "Loading content" }) => (
  <Stack h={"100%"} w={"100%"} justify={"center"} align={"center"} data-testid={"LoadingSpinner"}>
    <Loader type={"bars"} color={color} role={"status"} aria-label={label} />
  </Stack>
)
