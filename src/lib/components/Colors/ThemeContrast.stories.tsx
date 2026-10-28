import { FC } from "react"
import { Anchor, Badge, Box, Button as MantineButton, Group, Stack, Text, TextInput, useMantineColorScheme } from "@mantine/core"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { Button } from "../Button/Button"
import { Sidebar } from "../Sidebar/Sidebar"
import { Title } from "../Title/Title"
import { MockLink, mockLinkPropName } from "../../../storybook/mocks"
import { ActionCard } from "../ActionCard/ActionCard"

/** Exercises rendered text and selection pairings in both colour schemes. */
const ContrastExamples: FC = () => {
  const { setColorScheme } = useMantineColorScheme()
  return (
    <Stack p="lg" bg="var(--mantine-color-body)">
      <Group>
        <MantineButton variant="default" onClick={() => setColorScheme("light")}>
          Light mode
        </MantineButton>
        <MantineButton variant="default" onClick={() => setColorScheme("dark")}>
          Dark mode
        </MantineButton>
      </Group>
      <Text>Brand v1.2 — normal text must reach 4.5:1, including labels and placeholders.</Text>
      <Group>
        <Button data-contrast>Shared action</Button>
        <MantineButton data-contrast>Default action</MantineButton>
        {(["blue", "petroleum", "teal"] as const).map((color) => (
          <MantineButton key={color} color={color} data-contrast>
            {color} action
          </MantineButton>
        ))}
        <MantineButton color="petroleum" variant="outline" data-contrast>
          Outline action
        </MantineButton>
        <MantineButton color="petroleum" variant="light" data-contrast>
          Light action
        </MantineButton>
        <Anchor href="#contrast" data-contrast>
          Document link
        </Anchor>
      </Group>
      <Group>
        <Box p="md" bg="var(--accent-color)" c="white" data-contrast>
          Accent surface
        </Box>
        <Box p="md" bg="var(--surface-color)" c="white" data-contrast>
          Action surface
        </Box>
      </Group>
      <Title highlight="Petroleum">Petroleum heading</Title>
      <Box h={180} w={300}>
        <Sidebar
          items={[{ label: "Documents", path: "/documents", icon: "file" }]}
          LinkComponent={MockLink}
          linkPropName={mockLinkPropName}
          activePath="/documents"
        />
      </Box>
      <ActionCard text="Featured action" secondaryText="Supporting text on a coloured card" featured />
      <Group>
        <TextInput label="Document reference" placeholder="Enter a reference" variant="outline" />
        <Text c="dimmed" data-contrast>
          Supporting text
        </Text>
        <Text c="var(--error-color)" data-contrast>
          Error text
        </Text>
        <Text c="var(--success-color)" data-contrast>
          Success text
        </Text>
      </Group>
      <Group>
        <Badge color="green" variant="light" data-contrast>
          Archived
        </Badge>
        <Badge color="yellow" variant="light" data-contrast>
          Needs review
        </Badge>
        <Badge color="blue" variant="light" data-contrast>
          Processing
        </Badge>
      </Group>
    </Stack>
  )
}

const meta = { title: "Examples/Colors/Theme contrast", component: ContrastExamples } satisfies Meta<typeof ContrastExamples>
export default meta

// Read rendered sRGB colours, compositing translucent variant backgrounds over
// their ancestors. These tests exercise the provider and Mantine's CSS together.
const channels = (color: string) => {
  // Canvas resolves browser-supported CSS colours (including OKLCH) into sRGB pixels.
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("A 2D context is required to measure colour contrast")
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data
  return [red, green, blue, alpha / 255]
}

const luminance = (rgb: number[]) =>
  rgb.slice(0, 3).reduce((sum, channel, index) => {
    const value = channel / 255
    return sum + (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][index]
  }, 0)

const contrast = (element: Element, pseudo?: string) => {
  const layers: number[][] = []
  let ancestor: Element | null = element
  while (ancestor) {
    const background = channels(getComputedStyle(ancestor).backgroundColor)
    layers.push(background)
    if ((background[3] ?? 1) === 1) break
    ancestor = ancestor.parentElement
  }
  let background = [255, 255, 255]
  for (const layer of layers.reverse())
    background = layer.slice(0, 3).map((channel, index) => channel * (layer[3] ?? 1) + background[index] * (1 - (layer[3] ?? 1)))
  const foreground = channels(getComputedStyle(element, pseudo).color)
  const visibleForeground = foreground.slice(0, 3).map((channel, index) => channel * (foreground[3] ?? 1) + background[index] * (1 - (foreground[3] ?? 1)))
  const [darker, lighter] = [luminance(visibleForeground), luminance(background)].sort((a, b) => a - b)
  return (lighter + 0.05) / (darker + 0.05)
}

export const TextOnBrandColours: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const originalScheme = document.documentElement.getAttribute("data-mantine-color-scheme")
    try {
      for (const mode of ["Light", "Dark"]) {
        await userEvent.click(canvas.getByRole("button", { name: `${mode} mode` }))
        await waitFor(() => expect(document.documentElement).toHaveAttribute("data-mantine-color-scheme", mode.toLowerCase()))
        await waitFor(() => {
          for (const element of canvasElement.querySelectorAll(
            "[data-contrast], .mantine-Badge-label, [data-featured] h3, [data-featured] p, .mantine-Title-root span[style], a[data-active]",
          )) {
            expect(contrast(element), `${mode}: ${element.textContent}`).toBeGreaterThanOrEqual(4.5)
          }
          expect(contrast(canvas.getByPlaceholderText("Enter a reference"), "::placeholder"), `${mode}: placeholder`).toBeGreaterThanOrEqual(4.5)
        })
        for (const name of ["Shared action", "Default action", "Outline action", "Light action"]) {
          const action = canvas.getByRole("button", { name })
          await userEvent.hover(action)
          await waitFor(() => expect(contrast(action), `${mode}: ${name} hover`).toBeGreaterThanOrEqual(4.5))
          await userEvent.unhover(action)
        }
      }
    } finally {
      await userEvent.click(canvas.getByRole("button", { name: `${originalScheme === "dark" ? "Dark" : "Light"} mode` }))
    }
  },
}

export const PetroleumActionsAndSelection: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const originalScheme = document.documentElement.getAttribute("data-mantine-color-scheme")
    try {
      for (const mode of ["Light", "Dark"]) {
        await userEvent.click(canvas.getByRole("button", { name: `${mode} mode` }))
        await waitFor(() => expect(document.documentElement).toHaveAttribute("data-mantine-color-scheme", mode.toLowerCase()))
        for (const name of ["Shared action", "Default action", "petroleum action", "Outline action", "Light action"]) {
          const action = canvas.getByRole("button", { name })
          await waitFor(() => expect(contrast(action), `${mode}: ${name}`).toBeGreaterThanOrEqual(4.5))
          await userEvent.hover(action)
          await waitFor(() => expect(contrast(action), `${mode}: ${name} hover`).toBeGreaterThanOrEqual(4.5))
          await userEvent.unhover(action)
        }
        const selectedLink = canvas.getByRole("link", { name: "Documents" })
        await waitFor(() => expect(contrast(selectedLink), `${mode}: selected sidebar item`).toBeGreaterThanOrEqual(7))
        await userEvent.hover(selectedLink)
        expect(contrast(selectedLink), `${mode}: selected sidebar hover`).toBeGreaterThanOrEqual(7)
        await userEvent.unhover(selectedLink)
        expect(contrast(canvas.getByRole("link", { name: "Document link" })), `${mode}: link`).toBeGreaterThanOrEqual(7)
        const highlights = canvasElement.querySelectorAll(".mantine-Title-root span[style], [data-featured] h3, [data-featured] p")
        expect(highlights.length).toBeGreaterThan(0)
        for (const element of highlights) expect(contrast(element), `${mode}: ${element.textContent}`).toBeGreaterThanOrEqual(4.5)
      }
    } finally {
      await userEvent.click(canvas.getByRole("button", { name: `${originalScheme === "dark" ? "Dark" : "Light"} mode` }))
    }
  },
}

export const StatusChipColours: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const originalScheme = document.documentElement.getAttribute("data-mantine-color-scheme")
    try {
      for (const mode of ["Light", "Dark"]) {
        await userEvent.click(canvas.getByRole("button", { name: `${mode} mode` }))
        await waitFor(() => expect(document.documentElement).toHaveAttribute("data-mantine-color-scheme", mode.toLowerCase()))
        const backgrounds = new Set<string>()
        for (const label of ["Archived", "Needs review", "Processing"]) {
          const text = canvas.getByText(label, { exact: true })
          const badge = text.closest(".mantine-Badge-root")
          if (!badge) throw new Error(`Missing badge for ${label}`)
          const background = getComputedStyle(badge).backgroundColor
          const rgb = channels(background)
          // A readable label alone would pass even if all backgrounds became black.
          expect(Math.max(...rgb.slice(0, 3)) - Math.min(...rgb.slice(0, 3)), `${mode}: ${label} colour`).toBeGreaterThan(20)
          expect(contrast(text), `${mode}: ${label} text`).toBeGreaterThanOrEqual(7)
          backgrounds.add(background)
        }
        expect(backgrounds.size, `${mode}: distinct status colours`).toBe(3)
      }
    } finally {
      await userEvent.click(canvas.getByRole("button", { name: `${originalScheme === "dark" ? "Dark" : "Light"} mode` }))
    }
  },
}
