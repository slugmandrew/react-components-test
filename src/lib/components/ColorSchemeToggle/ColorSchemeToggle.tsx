import { FC } from "react"
import { Tooltip, useMantineColorScheme } from "@mantine/core"
import { ActionIcon } from "../ActionIcon/ActionIcon"

export const ColorSchemeToggle: FC = () => {
  const { colorScheme, setColorScheme } = useMantineColorScheme()
  const isLight = colorScheme === "light"
  return (
    <Tooltip label={"Theme Mode"}>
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
