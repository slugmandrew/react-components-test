import { FC, ReactNode, useEffect, useRef } from "react"
import { Container, Image, Stack, Text, useComputedColorScheme } from "@mantine/core"
import { Button } from "../Button/Button"
import { LoadingSpinner } from "../LoadingSpinner/LoadingSpinner"
import logoLight from "../../../public/Lasernet-Logo-Primary-Dark.svg"
import logoDark from "../../../public/lasernet-logo-lockup-white.png"

export type AppStatusProps = {
  message?: ReactNode
  error?: boolean
  onRetry?: () => void
  actionLabel?: string
  logo?: ReactNode
  timeoutMs?: number
  onTimeout?: () => void
}

/**
 * Full-screen loading or error presentation with theme-aware Lasernet branding.
 * Applications own recovery actions and slow-loading notifications.
 *
 * @param message Status text or rich content displayed below the logo.
 * @param error Whether the status represents a failure.
 * @param onRetry Optional recovery action. Suppresses the loading indicator.
 * @param actionLabel Recovery button label. Defaults to Try again.
 * @param logo Optional replacement for the default branding.
 * @param timeoutMs Loading delay before notifying the application. Defaults to 12000.
 * @param onTimeout Optional callback invoked once per loading countdown. Cancelled when loading ends or the screen unmounts.
 */
export const AppStatus: FC<AppStatusProps> = ({ message, error = false, onRetry, actionLabel = "Try again", logo, timeoutMs = 12000, onTimeout }) => {
  const isLightMode = useComputedColorScheme() === "light"
  const loading = !error && !onRetry
  const callback = useRef(onTimeout)
  useEffect(() => {
    callback.current = onTimeout
  }, [onTimeout])
  const enabled = loading && onTimeout !== undefined
  useEffect(() => {
    if (!enabled || !Number.isFinite(timeoutMs) || timeoutMs < 0) return
    const timer = setTimeout(() => callback.current?.(), timeoutMs)
    return () => clearTimeout(timer)
  }, [enabled, timeoutMs])

  return (
    <Container data-testid={"AppStatus"}>
      <Stack mih={"100vh"} justify={"center"} align={"center"} gap={"md"}>
        {logo === undefined ? <Image src={isLightMode ? logoLight : logoDark} alt={"Lasernet logo"} w={300} maw={"100%"} h={"auto"} mb={"md"} /> : logo}
        {loading && <LoadingSpinner label={"Loading"} />}
        <Text component={"div"} role={error ? "alert" : undefined} fw={600} mih={30} ta={"center"}>
          {message}
        </Text>
        {onRetry && <Button onClick={onRetry}>{actionLabel}</Button>}
      </Stack>
    </Container>
  )
}
