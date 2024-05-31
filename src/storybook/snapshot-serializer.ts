/** The jest-serializer-html package is available as a dependency of the test-runner */
const jestSerializerHtml = require('jest-serializer-html')

/** Local interface for specifying pattern checking properties */
interface INameCheckItem {
  pattern: string
  matchCount: number
}

/**
 * Custom Storybook snapshot serializer to preprocess the HTML before it is passed to the Test Runner
 */
module.exports = {
  /**
   * The test-runner calls the serialize function when the test reaches the expect(SomeHTMLElement).toMatchSnapshot().
   * It will replace all dynamic IDs and class names with static placeholders so that the snapshot is consistent.
   * For instance, from:
   *    <input id="mantine-jdkmtnaku" class="m_46b77525" placeholder="Some input..."/>
   * to:
   *    <input id="mantine-mocked-id-0" class="m_0" placeholder="Some input..." />
   */
  serialize(val: string): string {
    return jestSerializerHtml.print(replaceDynamicIDsAndClassNames(val))
  },
  test(val: string): string {
    return jestSerializerHtml.test(val)
  },
}

/**
 * Replaces all dynamically generated ID and class names within snapshot
 * @param {string} markup - snapshot HTML markup to be processed
 * @returns {string} finalised HTML markup with ID and class name replacements
 */
const replaceDynamicIDsAndClassNames = (markup: string): string => {
  /** Define our class name pattern checks */
  const classNameChecks: INameCheckItem[] = [
    { pattern: "m_", matchCount: 0, },      /** Mantine dynamic class names */
    { pattern: "_paper_", matchCount: 0, }, /** Mantine Paper component dynamic class names */
    { pattern: "sc-", matchCount: 0, },     /** Styled Components dynamic class names */
  ]

  /** Define our ID name pattern checks */
  const idNameChecks: INameCheckItem[] = [
    { pattern: "mantine-", matchCount: 0, } /** Mantine dynamic ID names */
  ]

  /** Keep track of ID and class names we've already seen */
  const classNameMap: Record<string, string> = {}
  const idNameMap: Record<string, string> = {}

  return removeMantineStyleTags(markup)
    /** Cycle through classes and replace matching patterns */
    .replace(/class="([\w-\s]+)"/g, (match, classNames: string) => {
      return `class="${replaceDynamicNames(classNames, classNameMap, classNameChecks)}"`
    })
    /** Cycle through IDs and replace matching patterns */
    .replace(/id="([\w-\s]+)"/g, (match, idNames: string) => {
      return `id="${replaceDynamicNames(idNames, idNameMap, idNameChecks)}"`
    })
    .replace(/for="([\w-\s]+)"/g, (match, idNames: string) => {
      return `for="${replaceDynamicNames(idNames, idNameMap, idNameChecks)}"`
    })
    .replace(/aria-describedby="([\w-\s]+)"/g, (match, idNames: string) => {
      return `aria-describedby="${replaceDynamicNames(idNames, idNameMap, idNameChecks)}"`
    })
    .replace(/aria-labelledby="([\w-\s]+)"/g, (match, idNames: string) => {
      return `aria-labelledby="${replaceDynamicNames(idNames, idNameMap, idNameChecks)}"`
    })
    .replace(/aria-controls="([\w-\s]+)"/g, (match, idNames: string) => {
      return `aria-controls="${replaceDynamicNames(idNames, idNameMap, idNameChecks)}"`
    })
}

/**
 * Helper for replacing all dynamically generated names in string for passed checks
 */
const replaceDynamicNames = (names: string, nameMap: Record<string, string>, nameChecks: INameCheckItem[]) => (
  names
    .split(/\s+/)
    .map((name) => {
      /** First, check if this is a name we've already generated a replacement for */
      if(Object.keys(nameMap).includes(name)) {
        return nameMap[name]
      }
      /** Loop through our defined pattern checks and replace if match */
      for(let idx = 0; idx < nameChecks.length; idx++) {
        if (name.startsWith(nameChecks[idx].pattern)) {
          nameMap[name] = `${nameChecks[idx].pattern}${nameChecks[idx].matchCount++}`
          return nameMap[name]
        }
      }
      /** return original name if no pattern match */
      return name
    })
    .join(" ")
)

/**
 * Helper for removing all Mantine <style> tags from passed markup
 */
const removeMantineStyleTags = (markup: string) => {
  let strippedMarkup = markup
  while (strippedMarkup.includes("<style data-mantine-styles")) {
    const mantineStart = strippedMarkup.indexOf("<style data-mantine-styles")
    const mantineEnd = strippedMarkup.indexOf("</style>", mantineStart)
    strippedMarkup = strippedMarkup.substring(0, mantineStart) + strippedMarkup.substring(mantineEnd + "</style>".length)
  }
  return strippedMarkup
}
