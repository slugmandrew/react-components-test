import { ActionIcon, useMantineColorScheme } from "@mantine/core"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faMoon, faSunBright } from "@fortawesome/sharp-regular-svg-icons"

const ColorSchemeToggle = () => {
  const { colorScheme, setColorScheme } = useMantineColorScheme()
  const isLight = colorScheme === "light"
  return (
    <ActionIcon variant="subtle" aria-label="Color Scheme Toggle">
      <FontAwesomeIcon
        icon={isLight ? faMoon : faSunBright}
        onClick={() => setColorScheme(isLight ? "dark" : "light")}
      />
    </ActionIcon>
  )
}

export default ColorSchemeToggle
