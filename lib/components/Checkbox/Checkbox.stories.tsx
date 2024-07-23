import type { Meta } from '@storybook/react';
import { Checkbox } from '@mantine/core';

/**
 * Checkbox is showcased here with some simple examples.
 *
 * We do not have our own Checkbox component as it is not needed. Simply using the Mantine checkbox will use the
 * correct styles, as set in the theme.
 */
const meta = {
  title: 'Components/Checkbox',
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <div style={{ margin: 10 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Checkbox>

export default meta;

/**
 *  Default story
 */
export const Default = () => (
  <Checkbox />
)

/**
 *  Checked story
 */
export const Checked = () => (
  <Checkbox checked />
)

/**
 *  Indeterminate story
 */
export const Indeterminate = () => (
  <Checkbox indeterminate />
)

/**
 *  Disabled story
 */
export const Disabled = () => (
  <Checkbox disabled />
)

/**
 *  With Label story
 */
export const WithLabel = () => (
  <Checkbox label="FormpipeUI Checkbox" />
)

/**
 *  With Label Left story
 */
export const WithLabelLeft = () => (
  <Checkbox label="FormpipeUI Checkbox" labelPosition="left" />
)

/**
 *  With Description story
 */
export const WithDescription = () => (
  <Checkbox label="FormpipeUI Checkbox" description="FormpipeUI description example text" />
)

/**
 *  With Error story
 */
export const WithError = () => (
  <Checkbox label="FormpipeUI Checkbox" error="FormpipeUI error message example text" />
)

/**
 *  With Size Large story
 */
export const WithSizeLarge = () => (
  <Checkbox label="FormpipeUI large checkbox example" size="lg" />
)

