import { FormpipeLength } from "global/types"
import { InputType } from "storybook/internal/types"

// various text options to be used in stories that need text
export const textOptions = [
  "Some short text",
  "Some text that is a bit longer, but not massively long",
  "Some text that is very long and may wrap onto multiple lines. This is a test of the card component, because the card component needs to be able to handle content of all types and sizes.",
  "This text is so darn long that it will wrap onto multiple lines and be very difficult to read. This is not just a test of the card component, but also a test of the limits of human patience. It also tests the limits of my ability to write filler text, as well as the limits of the English language. It's testing so many things in so many ways, it really is quite testing.",
]

// prettier-ignore
export const lengthOptions: FormpipeLength[] = [
  "100px", "200px", "400px", "600px", "1000px",
  "10rem", "20rem", "40rem", "60rem", "100rem",
  "10%", "20%", "40%", "60%", "100%",
  100, 200, 400, 600, 1000
]

// An icon control for use in stories where we require setting an icon
export const iconControl: InputType = {
  control: "select",
  table: {
    type: { summary: "FormpipeIcon" },
  },
}

// A length control for use in stories where we require setting the height, width, etc.
export const lengthControl: InputType = {
  control: "select",
  options: lengthOptions,
  table: {
    type: { summary: "FormpipeLength", detail: `"__rem" | "__%" | "__px" | number` },
    category: "Layout",
  },
}

// A spacing control for use in stories where we require setting padding or margins
export const spacingControl: InputType = {
  control: "select",
  options: ["xs", "sm", "md", "lg", "xl", "xxl"],
  table: {
    type: { summary: "FormpipeSpacing", detail: '"xs" | "sm" | "md" | "lg" | "xl" | "xxl"' },
    category: "Layout",
  },
}

// A size control for use in stories where we require setting a size
export const sizeControl: InputType = {
  control: "inline-radio",
  options: ["xs", "sm", "md", "lg", "xl"],
  table: {
    type: { summary: "FormpipeSize", detail: '"xs" | "sm" | "md" | "lg" | "xl"' },
    category: "Visual",
  },
}

// A control for setting a variant
export const variantControl: InputType = {
  control: "select",
  options: ["filled", "light", "outline", "subtle", "transparent", "white"],
  table: {
    type: { summary: "FormpipeVariant", detail: '"filled" | "light" | "outline" | "subtle" | "transparent" | "white"' },
    category: "Visual",
  },
}

// A control for setting a color
export const colorControl: InputType = {
  control: "select",
  options: ["primary", "secondary", "navy", "blue", "teal", "green", "yellow", "orange", "red", "pink", "gray", "dark"],
  table: {
    type: {
      summary: "FormpipeColor",
      detail: '"primary" | "secondary" | "navy" | "blue" | "teal" | "green" | "yellow" | "orange" | "red" | "pink" | "gray" | "dark"',
    },
    category: "Visual",
  },
}
