import { FC } from "react"
import { Tooltip, useComputedColorScheme, useMantineColorScheme } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"

export const ColorSchemeToggle: FC = () => {
  const { setColorScheme } = useMantineColorScheme()
  const colorScheme = useComputedColorScheme()
  const isLight = colorScheme === "light"
  return (
    <Tooltip label={`Switch to ${isLight ? "Dark" : "Light"} Mode`}>
      <ActionIcon
        variant="subtle"
        aria-label="Color Scheme Toggle"
        icon={isLight ? "moon" : "sun-bright"}
        size={"lg"}
        onClick={() => setColorScheme(isLight ? "dark" : "light")}
      />
    </Tooltip>
  )
}
