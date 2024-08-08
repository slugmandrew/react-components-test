import { Anchor, ColorSwatch, Group, Space, Stack, Text, Title } from "@mantine/core"
import { Button } from "lib/components/Button/Button"
import { ColorSchemeToggle } from "lib/components/ColorSchemeToggle/ColorSchemeToggle"

const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

function App() {
  return (
    <Stack p={"lg"}>
      <Group justify={"space-between"}>
        <Title order={1}>Formpipe 💜 React</Title>
        <ColorSchemeToggle />
      </Group>
      <p>Simple showcase of components while testing</p>
      <Title order={2}>Buttons</Title>
      {Object.entries({
        primary: ["#feeaff", "#f4d2fd", "#e5a4f7", "#d672f1", "#c948ed", "#c12eea", "#be1fea", "#a713d0", "#950bbb", "#8200a4"],
        secondary: ["#f4ebff", "#e4d1fb", "#c89ef9", "#a967f8", "#913bf7", "#8121f7", "#7916f8", "#680cdd", "#5b07c5", "#4e00ad"],
        navy: ["#ebeffe", "#d3daf8", "#a3b2f4", "#7087f1", "#4763ef", "#314cee", "#2741ef", "#1d33d5", "#152ebf", "#0627a7"],
        blue: ["#ebf8ff", "#d6edfa", "#a7daf8", "#76c6f6", "#55b5f5", "#44abf5", "#3ba5f6", "#2f90db", "#2281c4", "#006fad"],
        teal: ["#e2fffd", "#d2f8f6", "#aaeee9", "#7ee5dd", "#5bddd3", "#43d8cd", "#32d6c9", "#1ebdb1", "#02a99d", "#009389"],
        green: ["#f4fde7", "#e8f8d4", "#d1f1aa", "#b9e97c", "#a3e256", "#96de3d", "#8fdc2f", "#7bc221", "#6cac18", "#5a9508"],
        yellow: ["#fffbe0", "#fff6ca", "#ffed99", "#ffe362", "#ffda36", "#ffd518", "#ffd201", "#e3b900", "#caa500", "#ae8e00"],
        orange: ["#fff2e4", "#ffe4cf", "#fcc79e", "#faa869", "#f98e3e", "#f87d22", "#f87412", "#dd6306", "#c55600", "#ac4800"],
        red: ["#ffe8ee", "#ffd1d9", "#fba1b1", "#f66d86", "#f24261", "#f0274a", "#f0163e", "#d60530", "#c00029", "#a80021"],
        pink: ["#ffe9f7", "#ffd3e6", "#f7a4c8", "#f173a9", "#eb498f", "#e92f7f", "#e82077", "#cf1165", "#ba075a", "#a3004d"],
      }).map(([colorName, colorValues], index) => (
        <div key={index}>
          <Title order={4}>{colorName.toUpperCase()}</Title>
          <Group key={index}>
            <Button color={colorName} variant={"default"}>
              Default
            </Button>
            <Button color={colorName} variant={"filled"}>
              Filled
            </Button>
            <Button color={colorName} variant={"light"}>
              Light
            </Button>
            <Button color={colorName} variant={"outline"}>
              Outline
            </Button>
            <Button color={colorName} variant={"subtle"}>
              Subtle
            </Button>
            <Button color={colorName} variant={"transparent"}>
              Transparent
            </Button>
            <Button color={colorName} variant={"white"}>
              White
            </Button>
          </Group>
        </div>
      ))}

      <Space h={"md"} />
      {/* Show all the color scheme colors as they stand */}

      <Title order={3}>Colors</Title>
      <Text>
        These palettes were generated using{" "}
        <Anchor href="https://mantine.dev/colors-generator/" target={"_blank"}>
          Mantine Color Generator
        </Anchor>{" "}
        and Max's Secondary Colours guide. We need to select a standard 'primary shade' for all colours, which defaults to 6.
      </Text>

      {Object.entries({
        primary: ["#feeaff", "#f4d2fd", "#e5a4f7", "#d672f1", "#c948ed", "#c12eea", "#be1fea", "#a713d0", "#950bbb", "#8200a4"],
        secondary: ["#f4ebff", "#e4d1fb", "#c89ef9", "#a967f8", "#913bf7", "#8121f7", "#7916f8", "#680cdd", "#5b07c5", "#4e00ad"],
        navy: ["#ebeffe", "#d3daf8", "#a3b2f4", "#7087f1", "#4763ef", "#314cee", "#2741ef", "#1d33d5", "#152ebf", "#0627a7"],
        blue: ["#ebf8ff", "#d6edfa", "#a7daf8", "#76c6f6", "#55b5f5", "#44abf5", "#3ba5f6", "#2f90db", "#2281c4", "#006fad"],
        teal: ["#e2fffd", "#d2f8f6", "#aaeee9", "#7ee5dd", "#5bddd3", "#43d8cd", "#32d6c9", "#1ebdb1", "#02a99d", "#009389"],
        green: ["#f4fde7", "#e8f8d4", "#d1f1aa", "#b9e97c", "#a3e256", "#96de3d", "#8fdc2f", "#7bc221", "#6cac18", "#5a9508"],
        yellow: ["#fffbe0", "#fff6ca", "#ffed99", "#ffe362", "#ffda36", "#ffd518", "#ffd201", "#e3b900", "#caa500", "#ae8e00"],
        orange: ["#fff2e4", "#ffe4cf", "#fcc79e", "#faa869", "#f98e3e", "#f87d22", "#f87412", "#dd6306", "#c55600", "#ac4800"],
        red: ["#ffe8ee", "#ffd1d9", "#fba1b1", "#f66d86", "#f24261", "#f0274a", "#f0163e", "#d60530", "#c00029", "#a80021"],
        pink: ["#ffe9f7", "#ffd3e6", "#f7a4c8", "#f173a9", "#eb498f", "#e92f7f", "#e82077", "#cf1165", "#ba075a", "#a3004d"],
      }).map(([colorName, colorValues], index) => (
        <div key={index}>
          <Title order={4}>{colorName.toUpperCase()}</Title>
          <Group>
            {colorValues.map((color, index) => (
              <ColorSwatch color={color} key={index} withShadow={true}>
                {index}
              </ColorSwatch>
            ))}
          </Group>
        </div>
      ))}
    </Stack>
  )
}

export default App
