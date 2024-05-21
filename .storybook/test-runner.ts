import type { TestRunnerConfig } from '@storybook/test-runner';

/**
 * Test Runner configuration
 *
 * Enables snapshot testing
 */
const config: TestRunnerConfig = {
  async postVisit(page, context) {
    /** The #storybook-root element wraps each story */
    const elementHandler = await page.$('#storybook-root');
    const innerHTML = await elementHandler?.innerHTML();
    // @ts-ignore
    expect(innerHTML).toMatchSnapshot();
  },
};

export default config;
