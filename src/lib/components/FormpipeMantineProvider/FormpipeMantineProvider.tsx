import { FC, ReactNode } from "react"
import {
  ActionIcon,
  Badge,
  Checkbox,
  ColorSchemeScript,
  CSSVariablesResolver,
  FileInput,
  Highlight,
  Input,
  InputWrapper,
  Loader,
  MantineColorScheme,
  MantineColorsTuple,
  MantineProvider,
  MantineThemeOverride,
  MultiSelect,
  Notification,
  Progress,
  SegmentedControl,
  Select,
  Stepper,
  Tabs,
} from "@mantine/core"
import "@fontsource-variable/dm-sans"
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
import { registerIcons } from "../../../global/icons"
import { DatePickerInput, DateTimePicker, TimeInput } from "@mantine/dates"
import { Icon } from "../Icon/Icon"
import { Notifications } from "@mantine/notifications"
import stepperClasses from "./Stepper.module.css"

// set up our icons globally
registerIcons()

// Quiet precision: Mantine generator seeds, tuned to retain exact brand anchors
// and usable contrast. See docs/theme-colours.md for roles and shade choices.
const brandColors = {
  petroleum: "#007b7b",
  lightPetroleum: "#149a96",
  navy: "#111d32",
  darkTeal: "#034d4e",
  slateGrey: "#434d59",
  warmOffWhite: "#faf5eb",
  lightGreen: "#ceebd9",
  darkGreen: "#063721",
  lightYellow: "#f8e1aa",
  darkOlive: "#382c0d",
  lightBlue: "#c8e8fe",
  darkBlue: "#03324a",
  beige: "#e9dccd",
  darkBrown: "#30271d",
}

// prettier-ignore
const colors: Record<string, MantineColorsTuple> = {
  // Petroleum action scale, interpolated in OKLCH within sRGB.
  // Brand anchors: Light Petroleum at 5, Petroleum at 6, Dark Teal at 8.
  // Brand anchors are rounded to three decimals; exact hex values remain in brandColors.
  petroleum: [
    "oklch(0.97 0.014 191.489)",
    "oklch(0.94 0.023 191.489)",
    "oklch(0.88 0.040 191.489)",
    "oklch(0.79 0.065 191.489)",
    "oklch(0.69 0.094 191.489)",
    "oklch(0.621 0.104 191.489)", // 5. Light Petroleum (#149A96)
    "oklch(0.528 0.09 194.769)", // 6. Petroleum (#007B7B)
    "oklch(0.455 0.077 195.554)",
    "oklch(0.381 0.064 196.339)", // 8. Dark Teal (#034D4E)
    "oklch(0.308 0.05 196.339)",
  ],
  // Blue accent scale, interpolated in OKLCH within sRGB.
  // Light Blue and Dark Blue share a hue; the final shade shifts towards Navy.
  // Brand anchors are rounded to three decimals; exact hex values remain in brandColors.
  blue: [
    "oklch(0.97 0.015 238.052)",
    "oklch(0.915 0.045 238.052)", // Light Blue (#C8E8FE)
    "oklch(0.827 0.065 237.988)",
    "oklch(0.739 0.085 237.924)",
    "oklch(0.652 0.105 237.86)",
    "oklch(0.564 0.118 237.796)",
    "oklch(0.477 0.1 237.733)",
    "oklch(0.389 0.082 237.669)",
    "oklch(0.301 0.064 237.605)", // Dark Blue (#03324A)
    "oklch(0.231 0.044 260.999)", // Navy (#111D32)
  ],
  // Neutral ramps also theme Mantine components that do not use our custom vars.
  // gray: ["#f5f7f7", "#edf2f2", "#e2e8e9", "#d5dedf", "#afbcc2", "#79868e", "#65737e", brandColors.slateGrey, "#283849", brandColors.navy],
  // Mantine dark shades run from light text to deep surfaces.
  // navy: ["#f0f3fa", "#dee4ee", "#b9c6de", "#92a7cf", "#7185a3", "#4e6483", "#354c6b", "#263b56", "#1c2c44", brandColors.navy],
  // blue: ["#ebf8fe", brandColors.lightBlue, "#abdbf4", "#7cc7f1", "#5bb7ed", "#3996ce", "#2279ad", "#12618e", "#074c70", brandColors.darkBlue],
  // teal: ["#edfdfc", "#dcf8f7", "#b4f1ef", "#88d6cf", brandColors.lightPetroleum, "#078b88", brandColors.petroleum, "#006b6c", "#055c5d", brandColors.darkTeal],
  // Light green to dark green: a consistent-hue OKLCH scale.
  // Brand anchors are rounded to three decimals; exact hex values remain in brandColors.
  green: [
    "oklch(0.97 0.012 158.308)",
    "oklch(0.914 0.039 158.308)", // Light Green (#CEEBD9)
    "oklch(0.837 0.064 158.323)",
    "oklch(0.76 0.087 158.338)",
    "oklch(0.683 0.108 158.353)",
    "oklch(0.606 0.115 158.368)",
    "oklch(0.53 0.106 158.383)",
    "oklch(0.453 0.093 158.398)",
    "oklch(0.376 0.079 158.413)",
    "oklch(0.299 0.064 158.428)", // Dark Green (#063721)
  ],
  // Light yellow to dark olive: a golden OKLCH scale.
  // Brand anchors are rounded to three decimals; exact hex values remain in brandColors.
  yellow: [
    "oklch(0.97 0.025 87.947)",
    "oklch(0.915 0.075 87.947)", // Light Yellow (#F8E1AA)
    "oklch(0.838 0.102 87.92)",
    "oklch(0.761 0.122 87.894)",
    "oklch(0.684 0.127 87.868)",
    "oklch(0.607 0.116 87.841)",
    "oklch(0.53 0.099 87.815)",
    "oklch(0.453 0.083 87.789)",
    "oklch(0.376 0.066 87.762)",
    "oklch(0.299 0.049 87.736)", // Dark Olive (#382C0D)
  ],
  // orange: ["#fff2e4", "#ffe4cf", "#fcc79e", "#faa869", "#f98e3e", "#f87d22", "#f87412", "#dd6306", "#c55600", "#ac4800"],
  red: ["#ffe8ee", "#ffd1d9", "#fba1b1", "#f66d86", "#f24261", "#f0274a", "#f0163e", "#d60530", "#c00029", "#a80021"],
  // pink: ["#ffe9f7", "#ffd3e6", "#f7a4c8", "#f173a9", "#eb498f", "#e92f7f", "#e82077", "#cf1165", "#ba075a", "#a3004d"],
  // Beige to dark brown: a muted, warm OKLCH scale.
  // Brand anchors are rounded to three decimals; exact hex values remain in brandColors.
  brown: [
    "oklch(0.97 0.012 71.451)",
    "oklch(0.901 0.025 71.451)", // Beige (#E9DCCD)
    "oklch(0.823 0.031 71.231)",
    "oklch(0.746 0.038 71.01)",
    "oklch(0.668 0.044 70.789)",
    "oklch(0.59 0.047 70.569)",
    "oklch(0.513 0.047 70.348)",
    "oklch(0.435 0.042 70.127)",
    "oklch(0.357 0.033 69.907)",
    "oklch(0.28 0.022 69.686)", // Dark Brown (#30271D)
  ],
}

const formpipeTheme: MantineThemeOverride = {
  primaryColor: "petroleum", // Shared and Mantine actions use the same brand palette.
  primaryShade: { light: 6, dark: 4 },
  colors: colors,
  fontFamily: "DM Sans Variable, Arial, sans-serif",
  headings: {
    fontFamily: "Aspekta, Arial, sans-serif",
    fontWeight: "600",
  },
  fontFamilyMonospace: "DM Mono, Consolas, monospace",
  fontSmoothing: true,
  autoContrast: true, // automatically makes text black for lighter colours
  luminanceThreshold: 0.4,
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "2rem",
    xl: "4rem",
    xxl: "8rem",
  },
  defaultRadius: "md", // 6px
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
    brandColors,
  },

  // Customise components globally
  components: {
    Loader: Loader.extend({
      defaultProps: {
        type: "bars",
      },
    }),
    ActionIcon: ActionIcon.extend({
      classNames: actionIconClasses,
    }),
    Badge: Badge.extend({
      defaultProps: {
        variant: "light",
      },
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
        shadow: "none",
        radius: "lg",
        bd: "1px solid var(--border-color)",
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
        color: "petroleum",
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

const resolver: CSSVariablesResolver = (theme) => ({
  variables: {
    "--brand-color-light-green": theme.other.brandColors.lightGreen,
    "--brand-color-dark-green": theme.other.brandColors.darkGreen,
    "--brand-color-light-blue": theme.other.brandColors.lightBlue,
    "--brand-color-dark-blue": theme.other.brandColors.darkBlue,
    "--brand-color-light-yellow": theme.other.brandColors.lightYellow,
    "--brand-color-dark-brown": theme.other.brandColors.darkBrown,
  },
  light: {
    ...Object.fromEntries(Object.keys(colors).map((color) => [`--mantine-color-${color}-outline-hover`, `var(--mantine-color-${color}-0)`])),
    // Mantine Styles
    "--mantine-color-text": "#222",
    "--mantine-color-dimmed": theme.colors.gray[7],
    "--mantine-color-placeholder": theme.colors.gray[7],
    "--mantine-color-body": "#fcfcfc",
    "--accent-text-color": theme.colors.petroleum[6],
    "--mantine-color-anchor": theme.colors.petroleum[8],
    "--mantine-color-petroleum-text": theme.colors.petroleum[8],
    "--mantine-color-petroleum-light-color": theme.colors.petroleum[8],
    "--mantine-color-petroleum-outline": theme.colors.petroleum[8],
    "--mantine-color-petroleum-filled-hover": theme.colors.petroleum[8],
    "--mantine-color-error": theme.colors.red[7],
    "--mantine-color-success": theme.colors.green[6],
    "--input-asterisk-color": theme.colors.petroleum[4],
    // Custom Styles
    "--surface-color": theme.colors.petroleum[6],
    "--surface-color-hover": theme.colors.petroleum[8],
    "--accent-color": theme.colors.petroleum[6],
    "--muted-color": theme.colors.gray[2],
    "--muted-color-hover": theme.colors.gray[3],
    "--hover-bg": theme.colors.petroleum[0],
    "--card-hover-bg": theme.colors.gray[0],
    "--modified-bg": theme.colors.gray[0],
    "--active-bg": theme.colors.petroleum[0],
    "--disabled-color": theme.colors.gray[7],
    "--disabled-bg-color": theme.colors.gray[1],
    "--outline-color": theme.colors.petroleum[6],
    "--border-color": theme.colors.gray[3],
    "--description-color": theme.colors.gray[7],
  },
  dark: {
    // Mantine's darken() cannot parse our OKLCH ramps. Use existing theme shades
    // directly for light variants instead of letting every tint become black.
    ...Object.fromEntries(
      Object.keys(colors).flatMap((color) => [
        [`--mantine-color-${color}-light`, `var(--mantine-color-${color}-8)`],
        [`--mantine-color-${color}-light-hover`, `var(--mantine-color-${color}-7)`],
        [`--mantine-color-${color}-outline-hover`, `var(--mantine-color-${color}-9)`],
      ]),
    ),
    // Mantine Styles
    "--mantine-color-text": "#fff",
    "--mantine-color-dimmed": theme.colors.dark[1],
    "--mantine-color-placeholder": theme.colors.dark[1],
    "--mantine-color-body": theme.colors.dark[8],
    "--accent-text-color": theme.colors.petroleum[2],
    "--mantine-color-blue-filled": theme.colors.blue[6],
    "--mantine-color-blue-filled-hover": theme.colors.blue[8],
    "--mantine-color-blue-contrast": theme.white,
    "--mantine-color-petroleum-filled": theme.colors.petroleum[6],
    "--mantine-color-petroleum-contrast": theme.white,
    "--mantine-color-anchor": theme.colors.petroleum[2],
    "--mantine-color-petroleum-text": theme.colors.petroleum[2],
    "--mantine-color-petroleum-light-color": theme.colors.petroleum[2],
    "--mantine-color-petroleum-outline": theme.colors.petroleum[2],
    "--mantine-color-petroleum-filled-hover": theme.colors.petroleum[8],
    "--mantine-color-success": theme.colors.green[4],
    "--mantine-color-error": theme.colors.red[9],
    "--input-asterisk-color": theme.colors.petroleum[6],
    // Custom Styles
    "--surface-color": theme.colors.petroleum[6],
    "--surface-color-hover": theme.colors.petroleum[8],
    "--accent-color": theme.colors.petroleum[6],
    "--muted-color": theme.colors.dark[6],
    "--muted-color-hover": theme.colors.dark[5],
    "--hover-bg": theme.colors.dark[6],
    "--card-hover-bg": theme.colors.dark[5],
    "--modified-bg": theme.colors.dark[5],

    "--active-bg": theme.colors.petroleum[9],
    "--disabled-color": theme.colors.gray[6],
    "--disabled-bg-color": theme.colors.dark[6],
    "--outline-color": theme.colors.petroleum[4],
    "--border-color": theme.colors.dark[4],
    "--description-color": theme.colors.gray[6],
  },
})

type FormpipeMantineProviderProps = {
  defaultColorScheme?: MantineColorScheme
  children: ReactNode
}

/**
 * Root theme provider for the shared component library and consuming applications.
 * Loads library fonts/styles and registers icons; mounts one top-centre notification host.
 * Place once near the application root so descendants share the same Mantine theme.
 *
 * @param defaultColorScheme - Initial colour scheme for both the initialisation script and provider. Defaults to auto.
 * @param children - Application content receiving shared component defaults, theme tokens, and notifications.
 */
export const FormpipeMantineProvider: FC<FormpipeMantineProviderProps> = ({ defaultColorScheme, children }) => (
  <>
    <ColorSchemeScript defaultColorScheme={defaultColorScheme ?? "auto"} />
    <MantineProvider defaultColorScheme={defaultColorScheme ?? "auto"} theme={formpipeTheme} cssVariablesResolver={resolver}>
      <Notifications position={"top-center"} />
      {children}
    </MantineProvider>
  </>
)
