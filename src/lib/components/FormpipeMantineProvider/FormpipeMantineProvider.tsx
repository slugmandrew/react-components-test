import React, { FC, ReactNode } from "react"
import {
  ActionIcon,
  Checkbox,
  CheckboxGroup,
  CSSVariablesResolver,
  FileInput,
  MantineProvider,
  MantineThemeOverride,
  MultiSelect,
  NumberInput,
  PasswordInput,
  SegmentedControl,
  Select,
  Textarea,
  TextInput,
  Notification,
  Progress,
} from "@mantine/core"
import "@fontsource-variable/dm-sans"
import "@fontsource-variable/lexend"
import "@mantine/core/styles.css"
import "@mantine/dates/styles.css"
import "@mantine/notifications/styles.css"
import actionIconClasses from "./ActionIcon.module.css"
import checkboxClasses from "./Checkbox.module.css"
import inputClasses from "./Input.module.css"
import datePickerClasses from "./DatePicker.module.css"
import segmentedControlClasses from "./SegmentedControl.module.css"
import selectClasses from "./Select.module.css"
import notificationClasses from "./Notification.module.css"
import progressClasses from "./Progress.module.css"
import "../../../global/global.css"
import { library } from "@fortawesome/fontawesome-svg-core"
import { icons } from "../../../global/icons"
import { DatePickerInput, DateTimePicker, TimeInput } from "@mantine/dates"
import { Icon } from "../Icon/Icon"
import { Notifications } from "@mantine/notifications"

// set up our icons globally
library.add(icons)

// leave it on one line, prettier!
// prettier-ignore
export const colors = {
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
}
const formpipeTheme: MantineThemeOverride = {
  primaryColor: "primary",
  primaryShade: 6,
  // @ts-ignore it's easier to leave colors untyped, Mantine knows what it's doing.
  colors: colors,
  fontFamily: "DM Sans Variable, Arial, sans-serif",
  headings: {
    fontFamily: "Lexend Variable, Arial, sans-serif",
  },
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
    Checkbox: Checkbox.extend({
      classNames: checkboxClasses,
      defaultProps: {
        size: "sm",
        icon: ({ indeterminate, ...others }) => (indeterminate ? <Icon name={"dash"} {...others} /> : <Icon name={"check"} {...others} />),
      },
    }),
    CheckboxGroup: CheckboxGroup.extend({
      styles: {
        label: {
          fontWeight: 700,
          fontFamily: "var(--mantine-font-family-headings)",
        },
      },
    }),
    Tabs: {
      defaultProps: {
        color: "secondary.8",
      },
      styles: {
        tab: {
          fontFamily: "var(--mantine-font-family)",
          fontSize: "1.2rem",
          lineHeight: "1.5",
          fontWeight: 700,
          paddingLeft: "1.8rem",
          paddingRight: "1.8rem",
          borderBottomWidth: "2px",
        },
        // How to deal with tabs that are too wide for the container?
        // list: {
        //   flexWrap: "nowrap",
        //   overflow: "hidden",
        // },
        panel: {
          paddingTop: "1.8rem",
        },
      },
    },
    SegmentedControl: SegmentedControl.extend({
      classNames: segmentedControlClasses,
      defaultProps: {
        withItemsBorders: false,
        size: "md",
      },
    }),
    TextInput: TextInput.extend({
      classNames: inputClasses,
    }),
    NumberInput: NumberInput.extend({
      classNames: inputClasses,
    }),
    PasswordInput: PasswordInput.extend({
      classNames: inputClasses,
    }),
    FileInput: FileInput.extend({
      classNames: inputClasses,
      defaultProps: {
        leftSection: <Icon name="folder-open" />,
        placeholder: "Select file",
        clearable: true,
      },
    }),
    Textarea: Textarea.extend({
      classNames: inputClasses,
    }),
    TimeInput: TimeInput.extend({
      classNames: inputClasses,
      defaultProps: {
        leftSection: <Icon name="clock" />,
      },
    }),
    DatePickerInput: DatePickerInput.extend({
      classNames: { ...inputClasses, ...datePickerClasses },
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
      classNames: { ...inputClasses, ...datePickerClasses },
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
        icon: <Icon name="message" />,
      },
    }),
    Progress: Progress.extend({
      classNames: progressClasses,
      defaultProps: {
        radius: "xl",
        size: "sm",
      },
      // vars: (theme, props) => {
      //   if
      // }
    }),
  },
  // Extra variables for use in CSS
  other: {
    paginationSizes: {
      xs: "10px",
      sm: "15px",
      md: "50px",
      lg: "80px",
      xl: "100px",
    },
  },
}

// Leaving this here for now as it will likely be useful later on
const resolver: CSSVariablesResolver = (theme) => ({
  variables: {
    "--pagination-control-size-xs": theme.other.paginationSizes.xs,
    "--pagination-control-size-sm": theme.other.paginationSizes.sm,
    "--pagination-control-size-md": theme.other.paginationSizes.md,
    "--pagination-control-size-lg": theme.other.paginationSizes.lg,
    "--pagination-control-size-xl": theme.other.paginationSizes.xl,
  },
  light: {
    "--mantine-color-body": theme.colors.gray[0],
  },
  dark: {
    "--mantine-color-body": theme.colors.dark[8],
  },
})

export const FormpipeMantineProvider: FC<{ children: ReactNode }> = ({ children }) => (
  <MantineProvider theme={formpipeTheme} cssVariablesResolver={resolver} deduplicateCssVariables={true}>
    <Notifications position={"top-center"} />
    {children}
  </MantineProvider>
)
