import { Anchor, ColorSwatch, Group, Space, Stack, Text, Title } from "@mantine/core"
import { Button } from "lib/components/Button/Button"
import ColorSchemeToggle from "lib/components/ColorSchemeToggle/ColorSchemeToggle"
import { colors } from "lib/components/FormpipeMantineProvider/FormpipeMantineProvider"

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
      {Object.entries(colors).map(([colorName, colorValues], index) => (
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

      {Object.entries(colors).map(([colorName, colorValues], index) => (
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
