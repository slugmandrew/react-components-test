module.exports = {
  plugins: {
    "postcss-preset-mantine": {
      // Do we want this? Not sure if there could be slight issues with transforming some values
      // autoRem: true,
    },
    "postcss-simple-vars": {
      variables: {
        "mantine-breakpoint-xs": "36em", // 576px
        "mantine-breakpoint-sm": "48em", // 768px
        "mantine-breakpoint-md": "62em", // 992px
        "mantine-breakpoint-lg": "75em", // 1200px
        "mantine-breakpoint-xl": "88em", // 1408px
        "mantine-breakpoint-xxl": "112.5em", // 1800px
      },
    },
  },
}
