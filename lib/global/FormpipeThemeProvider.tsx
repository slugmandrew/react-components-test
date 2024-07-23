import React from "react"
import { MantineProvider, MantineThemeOverride } from "@mantine/core"
import "@mantine/core/styles.css"

export const colors = {
  primary: ["#feeaff", "#f4d2fd", "#e5a4f7", "#d672f1", "#c948ed", "#c12eea", "#be1fea", "#a713d0", "#950bbb", "#8200a4"],
  secondary: ["#f4ebff", "#e4d1fb", "#c89ef9", "#a967f8", "#913bf7", "#8121f7", "#7916f8", "#680cdd", "#5b07c5", "#4e00ad"],
  navy: ["#ebeffe", "#d3daf8", "#a3b2f4", "#7087f1", "#4763ef", "#314cee", "#2741ef", "#1d33d5", "#152ebf", "#0627a7"],
  blue: ["#ebf8ff", "#d6edfa", "#a7daf8", "#76c6f6", "#55b5f5", "#44abf5", "#3ba5f6", "#2f90db", "#2281c4", "#006fad"],
  lightblue: ["#e5f8ff", "#d2ebfc", "#a8d3f1", "#7bbae8", "#56a5e1", "#3d98dc", "#2d92db", "#1c7ec3", "#0870b0", "#00619c"],
  teal: ["#e2fffd", "#d2f8f6", "#aaeee9", "#7ee5dd", "#5bddd3", "#43d8cd", "#32d6c9", "#1ebdb1", "#02a99d", "#009389"],
  green: ["#f4fde7", "#e8f8d4", "#d1f1aa", "#b9e97c", "#a3e256", "#96de3d", "#8fdc2f", "#7bc221", "#6cac18", "#5a9508"],
  yellowgreen: ["#feffe6", "#fdffd0", "#faff9f", "#f8ff69", "#f6ff40", "#f5ff29", "#f4ff1d", "#d8e310", "#c0c900", "#a4ad00"],
  yellow: ["#fffbe0", "#fff6ca", "#ffed99", "#ffe362", "#ffda36", "#ffd518", "#ffd201", "#e3b900", "#caa500", "#ae8e00"],
  orange: ["#fff2e4", "#ffe4cf", "#fcc79e", "#faa869", "#f98e3e", "#f87d22", "#f87412", "#dd6306", "#c55600", "#ac4800"],
  red: ["#ffe8ee", "#ffd1d9", "#fba1b1", "#f66d86", "#f24261", "#f0274a", "#f0163e", "#d60530", "#c00029", "#a80021"],
  pink: ["#ffe9f7", "#ffd3e6", "#f7a4c8", "#f173a9", "#eb498f", "#e92f7f", "#e82077", "#cf1165", "#ba075a", "#a3004d"],
}
export const companyTheme: MantineThemeOverride = {
  primaryColor: "primary",
  primaryShade: 6,
  // @ts-ignore meh
  colors: colors,
  fontFamily: "Arial, sans-serif",
  headings: {
    fontFamily: "Futura PT Heavy, Century Gothic Bold, Arial, sans-serif",
  },
  cursorType: "pointer",
  components: {
    Checkbox: {
      defaultProps: {
        color: "secondary",
        size: "10px",
      },
      styles: {
        input: {
          border: "1px solid var(--mantine-color-secondary-7)",
          borderRadius: 0,
          backgroundColor: "white",
        },
        icon: {
          color: "black",
          height: "80%",
          width: "80%",
        },
      },
    },
  },
}

export const FormpipeMantineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <MantineProvider theme={companyTheme}>{children}</MantineProvider>
)
