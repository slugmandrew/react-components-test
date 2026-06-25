import { Meta } from "@storybook/react-vite"
import { Text, Title } from "@mantine/core"

const meta = {
  title: "Examples/Fonts",
  argTypes: {
    children: {
      control: {
        type: "text",
      },
      description: "Text to display in the font style",
      table: {
        type: { summary: "string" },
      },
    },
  },
  args: {
    children: "the quick brown fox jumps over the lazy dog",
  },
} satisfies Meta

export default meta

const lasernetStyle = { fontFamily: "Lasernet Aspekta" }
const aspektaStyle = { fontFamily: "Aspekta" }

export const Aspekta400 = () => {
  return (
    <Title order={1} style={{ ...aspektaStyle, fontWeight: 400 }}>
      the quick brown fox jumps over the lazy dog (Aspekta 400)
    </Title>
  )
}

export const LasernetAspekta400 = () => {
  return (
    <Title order={1} style={lasernetStyle}>
      the quick brown fox jumps over the lazy dog (Lasernet Aspekta 400)
    </Title>
  )
}

export const Aspekta500 = () => {
  return (
    <Title order={1} style={{ ...aspektaStyle, fontWeight: 500 }}>
      the quick brown fox jumps over the lazy dog (Aspekta 500)
    </Title>
  )
}

export const LasernetAspekta500 = () => {
  return (
    <Title order={1} style={{ ...lasernetStyle, fontWeight: 500 }}>
      the quick brown fox jumps over the lazy dog (Lasernet Aspekta 500)
    </Title>
  )
}

export const Aspekta700 = () => {
  return (
    <Title order={1} style={{ ...aspektaStyle, fontWeight: 700 }}>
      the quick brown fox jumps over the lazy dog (Aspekta 700)
    </Title>
  )
}
