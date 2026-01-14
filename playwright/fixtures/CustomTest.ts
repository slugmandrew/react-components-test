import { test as base } from "@playwright/test"
import ActionCardPageObj from "../pagemodels/ActionCardPageObj"
import UserCardPageObj from "../pagemodels/UserCardPageObj"
import SelectPageObj from "../pagemodels/SelectPageObj"
import MultiSelectPageObj from "../pagemodels/MultiSelectPageObj"

type Fixtures = {
  /* Page Objects */
  actionCardPage: ActionCardPageObj
  userCardPage: UserCardPageObj
  selectPage: SelectPageObj
  multiSelectPage: MultiSelectPageObj
}

/**
 * Base test that depends on the AuthBaseTest and adds various page-related fixtures.
 * Import test and expect from this file instead of @playwright/test most of the time.
 */
export const test = base.extend<Fixtures>({
  /**
   *  Page Objects
   */
  actionCardPage: async ({ page }, use) => {
    const actionCardShowcasePageObj = new ActionCardPageObj(page)
    await actionCardShowcasePageObj.goto()
    await use(actionCardShowcasePageObj)
  },
  userCardPage: async ({ page }, use) => {
    const userCardShowcasePageObj = new UserCardPageObj(page)
    await userCardShowcasePageObj.goto()
    await use(userCardShowcasePageObj)
  },
  selectPage: async ({ page }, use) => {
    const selectShowcasePageObj = new SelectPageObj(page)
    await selectShowcasePageObj.goto()
    await use(selectShowcasePageObj)
  },
  multiSelectPage: async ({ page }, use) => {
    const multiSelectShowcasePageObj = new MultiSelectPageObj(page)
    await multiSelectShowcasePageObj.goto()
    await use(multiSelectShowcasePageObj)
  },
})

// We export expect here so we can import both from this file
export { expect } from "@playwright/test"
