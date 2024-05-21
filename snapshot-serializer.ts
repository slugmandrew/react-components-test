/** The jest-serializer-html package is available as a dependency of the test-runner */
const jestSerializerHtml = require('jest-serializer-html')

/** Define the dynamic patterns we want to replace */
const DYNAMIC_ID_PATTERN = /"mantine-([-\w]+)?"/g

/**
 * Custom Storybook snapshot serializer to preprocess the HTML before its passed to the Test Runner
 */
module.exports = {
  /**
   * The test-runner calls the serialize function when the test reaches the expect(SomeHTMLElement).toMatchSnapshot().
   * It will replace all dynamic IDs with a static placeholder so that the snapshot is consistent.
   * For instance, from:
   *    <input id="mantine-jdkmtnaku" placeholder="Some input..."/>
   * to:
   *    <input id="mantine-mocked-id" placeholder="Some input..." />
   */
  serialize(val: string): string {
    const withFixedIds = val.replace(DYNAMIC_ID_PATTERN, 'mantine-mocked-id')
    return jestSerializerHtml.print(withFixedIds)
  },
  test(val: string): string {
    return jestSerializerHtml.test(val)
  },
}
