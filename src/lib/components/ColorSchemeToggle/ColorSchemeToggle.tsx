import { FC } from "react"
import { Tooltip, useComputedColorScheme, useMantineColorScheme } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"

export const ColorSchemeToggle: FC = () => {
  const { setColorScheme } = useMantineColorScheme()
  const colorScheme = useComputedColorScheme()
  const isLight = colorScheme === "light"
  return (
    <ActionIcon
      tooltip={`Switch to ${isLight ? "Dark" : "Light"} Mode`}
      variant="subtle"
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      aria-pressed={!isLight}
      icon={isLight ? "moon" : "sun-bright"}
      size={"lg"}
      onClick={() => setColorScheme(isLight ? "dark" : "light")}
    />
  )
}
