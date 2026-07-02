import React, { FC, ReactNode } from "react"
import {
  ActionIcon,
  Checkbox,
  CheckboxGroup,
  ColorSchemeScript,
  CSSVariablesResolver,
  Highlight,
  FileInput,
  Input,
  InputWrapper,
  MantineColorScheme,
  MantineProvider,
  MantineThemeOverride,
  MultiSelect,
  Notification,
  Progress,
  SegmentedControl,
  Select,
  Tabs,
  Stepper,
} from "@mantine/core"
import "@fontsource-variable/dm-sans"
import "@fontsource-variable/lexend"
import "@fontsource/dm-mono"
import "@mantine/core/styles.css"
import "@mantine/dates/styles.css"
import "@mantine/notifications/styles.css"
import actionIconClasses from "./ActionIcon.module.css"
import checkboxClasses from "./Checkbox.module.css"
import inputClasses from "./Input.module.css"
import inputWrapperClasses from "./InputWrapper.module.css"
import datePickerClasses from "./DatePicker.module.css"
import segmentedControlClasses from "./SegmentedControl.module.css"
import selectClasses from "./Select.module.css"
import notificationClasses from "./Notification.module.css"
import progressClasses from "./Progress.module.css"
import tabsClasses from "./Tabs.module.css"
import "../../../global/fonts.css"
import "../../../global/global.css"
import { IconPack, library } from "@fortawesome/fontawesome-svg-core"
import { icons } from "../../../global/icons"
import { DatePickerInput, DateTimePicker, TimeInput } from "@mantine/dates"
import { Icon } from "../Icon/Icon"
import { Notifications } from "@mantine/notifications"
import stepperClasses from "./Stepper.module.css"

// set up our icons globally.
// `icons` is intentionally typed with an FA-free stand-in (see icons.ts) to keep FontAwesome out
// of the public declarations, so we cast back to the runtime shape FontAwesome expects here.
library.add(icons as unknown as IconPack)

export const colors = {
  primary: [
    "oklch(0.95 0.024 25.243)",
    "oklch(0.877 0.062 25.243)",
    "oklch(0.803 0.106 25.243)",
    "oklch(0.73 0.157 25.243)",
    "oklch(0.657 0.217 25.243)",
    "oklch(0.583 0.224 25.243)",
    "oklch(0.51 0.196 25.243)",
    "oklch(0.437 0.168 25.243)",
    "oklch(0.363 0.139 25.243)",
    "oklch(0.29 0.111 25.243)",
  ],
  secondary: [
    "oklch(0.95 0.026 245)",
    "oklch(0.87 0.069 245)",
    "oklch(0.79 0.114 245)",
    "oklch(0.71 0.162 245)",
    "oklch(0.63 0.159 245)",
    "oklch(0.55 0.138 245)",
    "oklch(0.47 0.118 245)",
    "oklch(0.39 0.098 245)",
    "oklch(0.31 0.078 245)",
    "oklch(0.23 0.058 245)",
  ],
  purple: [
    "oklch(0.95 0.019 295)",
    "oklch(0.861 0.054 295)",
    "oklch(0.772 0.093 295)",
    "oklch(0.683 0.134 295)",
    "oklch(0.594 0.178 295)",
    "oklch(0.506 0.198 295)",
    "oklch(0.417 0.163 295)",
    "oklch(0.328 0.128 295)",
    "oklch(0.239 0.093 295)",
    "oklch(0.15 0.059 295)",
  ],
  // secondary: ["#e8f7ff", "#dbe9f4", "#bbcfdf", "#98b4cb", "#7b9dba", "#678eb0", "#5c87ac", "#4b7597", "#3e6889", "#2d5a7b"],
  navy: ["#ebeffe", "#d3daf8", "#a3b2f4", "#7087f1", "#4763ef", "#314cee", "#2741ef", "#1d33d5", "#152ebf", "#0627a7"],
  blue: ["#ebf8ff", "#d6edfa", "#a7daf8", "#76c6f6", "#55b5f5", "#44abf5", "#3ba5f6", "#2f90db", "#2281c4", "#006fad"],
  teal: ["#e2fffd", "#d2f8f6", "#aaeee9", "#7ee5dd", "#5bddd3", "#43d8cd", "#32d6c9", "#1ebdb1", "#02a99d", "#009389"],
  green: ["#f4fde7", "#e8f8d4", "#d1f1aa", "#b9e97c", "#a3e256", "#96de3d", "#8fdc2f", "#7bc221", "#6cac18", "#5a9508"],
  yellow: ["#fffbe0", "#fff6ca", "#ffed99", "#ffe362", "#ffda36", "#ffd518", "#ffd201", "#e3b900", "#caa500", "#ae8e00"],
  orange: ["#fff2e4", "#ffe4cf", "#fcc79e", "#faa869", "#f98e3e", "#f87d22", "#f87412", "#dd6306", "#c55600", "#ac4800"],
  red: ["#ffe8ee", "#ffd1d9", "#fba1b1", "#f66d86", "#f24261", "#f0274a", "#f0163e", "#d60530", "#c00029", "#a80021"],
  pink: ["#ffe9f7", "#ffd3e6", "#f7a4c8", "#f173a9", "#eb498f", "#e92f7f", "#e82077", "#cf1165", "#ba075a", "#a3004d"],
  warm: ["#fcf4ed", "#f5e7db", "#edccb0", "#e6b081", "#e0985a", "#dc8941", "#db8134", "#c26e27", "#ad6220", "#975317"],
}

const formpipeTheme: MantineThemeOverride = {
  primaryColor: "secondary",
  primaryShade: 6,
  // @ts-ignore it's easier to leave colors untyped, Mantine knows what it's doing.
  colors: colors,
  fontFamily: "DM Sans Variable, Arial, sans-serif",
  headings: {
    fontFamily: "Aspekta, Arial, sans-serif",
    fontWeight: "600",
  },
  fontFamilyMonospace: "DM Mono, Consolas, monospace",
  fontSmoothing: true,
  autoContrast: true, // automatically makes text black for lighter colours
  luminanceThreshold: 0.4, // threshold for the above behaviour
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "2rem",
    xl: "4rem",
    xxl: "8rem",
  },
  defaultRadius: "sm", // 4px
  white: "#fff",
  black: "#222",
  cursorType: "pointer",
  breakpoints: {
    // Must match postcss.config.cjs!
    xs: "36em", // 576px
    sm: "48em", // 768px
    md: "62em", // 992px
    lg: "75em", // 1200px
    xl: "88em", // 1408px
    xxl: "112.5em", // 1800px
  },
  other: {
    // Here more for posterity than anything else.
    brandColors: {
      laserRed: "#fa4244",
      warmGrey: "#fcf3eb",
      darkRed: "#330e10",
      lightGreen: "#e1fae1",
      darkGreen: "#07362f",
      lightBlue: "#c9e4f6",
      darkBlue: "#132638",
      lightYellow: "#fff1b7",
      darkBrown: "#483815",
      lightPurple: "#dad4ff",
      darkPurple: "#170e40",
    },
  },

  // Customise components globally
  components: {
    ActionIcon: ActionIcon.extend({
      classNames: actionIconClasses,
    }),
    Tooltip: {
      defaultProps: {
        radius: "sm",
        p: "sm",
        arrowSize: 8,
      },
    },
    Card: {
      defaultProps: {
        shadow: "xs",
        radius: "sm",
      },
    },
    Checkbox: Checkbox.extend({
      classNames: checkboxClasses,
      defaultProps: {
        size: "sm",
        icon: ({ indeterminate, ...others }) => (indeterminate ? <Icon name={"dash"} {...others} /> : <Icon name={"check"} {...others} />),
      },
    }),
    Highlight: Highlight.extend({
      defaultProps: {
        color: "secondary",
      },
    }),
    Tabs: Tabs.extend({
      classNames: tabsClasses,
    }),
    SegmentedControl: SegmentedControl.extend({
      classNames: segmentedControlClasses,
      defaultProps: {
        withItemsBorders: false,
        size: "md",
      },
    }),
    Input: Input.extend({
      classNames: inputClasses,
    }),
    InputWrapper: InputWrapper.extend({
      classNames: inputWrapperClasses,
    }),
    FileInput: FileInput.extend({
      defaultProps: {
        leftSection: <Icon name="folder-open" />,
        placeholder: "Select file",
        clearable: true,
      },
    }),
    TimeInput: TimeInput.extend({
      defaultProps: {
        leftSection: <Icon name="clock" />,
      },
    }),
    DatePickerInput: DatePickerInput.extend({
      classNames: datePickerClasses,
      defaultProps: {
        clearable: true,
        placeholder: "Select date",
        leftSection: <Icon name="calendar" />,
        leftSectionPointerEvents: "none",
        previousIcon: <Icon name="arrow-left" />,
        nextIcon: <Icon name="arrow-right" />,
      },
    }),
    DateTimePicker: DateTimePicker.extend({
      classNames: datePickerClasses,
      defaultProps: {
        clearable: true,
        placeholder: "Select date and time",
        leftSection: <Icon name="calendar" />,
        leftSectionPointerEvents: "none",
        previousIcon: <Icon name="arrow-left" />,
        nextIcon: <Icon name="arrow-right" />,
        submitButtonProps: {
          variant: "outline",
        },
      },
    }),
    Select: Select.extend({
      classNames: selectClasses,
      defaultProps: {
        rightSection: <Icon name="angle-down" />,
        checkIconPosition: "right",
      },
    }),
    MultiSelect: MultiSelect.extend({
      classNames: selectClasses,
      defaultProps: {
        rightSection: <Icon name="angle-down" />,
        checkIconPosition: "right",
      },
    }),
    Notification: Notification.extend({
      classNames: notificationClasses,
      defaultProps: {
        variant: "info",
        p: "md",
        icon: <Icon name="circle-info" />,
      },
    }),
    Progress: Progress.extend({
      classNames: progressClasses,
      defaultProps: {
        radius: "xl",
        size: "sm",
      },
    }),
    Stepper: Stepper.extend({
      defaultProps: {},
      classNames: stepperClasses,
    }),
  },
}

// Leaving this here for now as it will likely be useful later on
const resolver: CSSVariablesResolver = (theme) => ({
  variables: {
    "--brand-color-laser-red": theme.other.brandColors.laserRed,
    "--brand-color-warm-grey": theme.other.brandColors.warmGrey,
    "--brand-color-dark-red": theme.other.brandColors.darkRed,
    "--brand-color-light-green": theme.other.brandColors.lightGreen,
    "--brand-color-dark-green": theme.other.brandColors.darkGreen,
    "--brand-color-light-blue": theme.other.brandColors.lightBlue,
    "--brand-color-dark-blue": theme.other.brandColors.darkBlue,
    "--brand-color-light-yellow": theme.other.brandColors.lightYellow,
    "--brand-color-dark-brown": theme.other.brandColors.darkBrown,
    "--brand-color-light-purple": theme.other.brandColors.lightPurple,
    "--brand-color-dark-purple": theme.other.brandColors.darkPurple,
  },
  light: {
    // Mantine Styles
    "--mantine-color-text": "#222",
    "--mantine-color-body": "#fcfcfc",
    "--mantine-color-error": theme.colors.red[8],
    "--mantine-color-success": theme.colors.green[8],
    "--input-asterisk-color": theme.colors.primary[4],
    // Custom Styles
    "--surface-color": theme.colors.secondary[7],
    "--surface-color-hover": theme.colors.secondary[6],
    "--accent-color": theme.colors.primary[4],
    "--accent-color-hover": theme.colors.primary[5],
    "--muted-color": theme.colors.gray[2],
    "--muted-color-hover": theme.colors.gray[3],
    "--hover-bg": theme.colors.gray[1],
    "--modified-bg": theme.colors.gray[0],
    "--active-bg": theme.colors.secondary[0],
    "--disabled-color": theme.colors.gray[5],
    "--disabled-bg-color": theme.colors.gray[1],
    "--outline-color": theme.colors.secondary[5],
    "--error-color": theme.colors.red[8],
    "--success-color": theme.colors.green[8],
    "--border-color": theme.colors.gray[3],
    "--description-color": theme.colors.gray[7],
  },
  dark: {
    // Mantine Styles
    "--mantine-color-text": "#fff",
    "--mantine-color-body": theme.colors.dark[8],
    "--mantine-color-error": theme.colors.red[6],
    "--mantine-color-success": theme.colors.green[6],
    "--input-asterisk-color": theme.colors.primary[6],
    // Custom Styles
    "--surface-color": theme.colors.secondary[5],
    "--surface-color-hover": theme.colors.secondary[6],
    "--accent-color": theme.colors.primary[6],
    "--accent-color-hover": theme.colors.primary[6],
    "--muted-color": theme.colors.dark[6],
    "--muted-color-hover": theme.colors.dark[5],
    "--hover-bg": theme.colors.dark[6],
    "--modified-bg": theme.colors.dark[5],
    "--active-bg": theme.colors.dark[9],
    "--disabled-color": theme.colors.gray[6],
    "--disabled-bg-color": theme.colors.dark[6],
    "--outline-color": theme.colors.secondary[4],
    "--error-color": theme.colors.red[6],
    "--success-color": theme.colors.green[6],
    "--border-color": theme.colors.dark[4],
    "--description-color": theme.colors.gray[6],
  },
})

export const FormpipeMantineProvider: FC<{ defaultColorScheme?: MantineColorScheme; children: ReactNode }> = ({ defaultColorScheme, children }) => (
  <>
    <ColorSchemeScript defaultColorScheme={defaultColorScheme ?? "auto"} />
    <MantineProvider defaultColorScheme={defaultColorScheme ?? "auto"} theme={formpipeTheme} cssVariablesResolver={resolver}>
      <Notifications position={"top-center"} />
      {children}
    </MantineProvider>
  </>
)
