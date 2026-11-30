import { test as base } from "@playwright/test"
import ActionCardPageObj from "../pagemodels/ActionCardPageObj"
import UserCardPageObj from "../pagemodels/UserCardPageObj"
import SelectPageObj from "../pagemodels/SelectPageObj"
import MultiSelectPageObj from "../pagemodels/MultiSelectPageObj"
import ModalPageObj from "../pagemodels/ModalPageObj"
import SideDrawerPageObj from "../pagemodels/SideDrawerPageObj"
import SideDrawerTabbedPageObj from "playwright/pagemodels/SideDrawerTabbedPageObj"
import SidePanelPageObj from "playwright/pagemodels/SidePanelPageObj"
import InputPageObj from "../pagemodels/InputPageObj"
import SegmentedControlPageObj from "../pagemodels/SegmentedControlPageObj"
import TablePageObj from "../pagemodels/TablePageObj"
import DatePickerPageObj from "../pagemodels/DatePickerPageObj"

import LoadingSpinnerPageObj from "../pagemodels/LoadingSpinnerPageObj"
import SuspenseSpinnerPageObj from "../pagemodels/SuspenseSpinnerPageObj"
import ErrorReferencePageObj from "../pagemodels/ErrorReferencePageObj"
import NotFoundPageObj from "../pagemodels/NotFoundPageObj"
import ErrorDisplayPageObj from "../pagemodels/ErrorDisplayPageObj"
import BoundaryPageObj from "../pagemodels/BoundaryPageObj"
import AppStatusPageObj from "../pagemodels/AppStatusPageObj"
import ToggleButtonsPageObj from "../pagemodels/ToggleButtonsPageObj"
import QuickNavigationPageObj from "../pagemodels/QuickNavigationPageObj"

type Fixtures = {
  cardDensity: "regular" | "compact"
  userCardType: "card" | "item"
  /* Page Objects */
  actionCardPage: ActionCardPageObj
  userCardPage: UserCardPageObj
  selectPage: SelectPageObj
  multiSelectPage: MultiSelectPageObj
  modalPage: ModalPageObj
  sideDrawerPage: SideDrawerPageObj
  sideDrawerTabbedPage: SideDrawerTabbedPageObj
  sidePanelPage: SidePanelPageObj
  datePickerPage: DatePickerPageObj
  inputPage: InputPageObj
  segmentedControlPage: SegmentedControlPageObj
  tablePage: TablePageObj
  loadingSpinnerPage: LoadingSpinnerPageObj
  suspenseSpinnerPage: SuspenseSpinnerPageObj
  errorReferencePage: ErrorReferencePageObj
  notFoundPage: NotFoundPageObj
  errorDisplayPage: ErrorDisplayPageObj
  boundaryPage: BoundaryPageObj
  appStatusPage: AppStatusPageObj
  toggleButtonsPage: ToggleButtonsPageObj
  quickNavigationPage: QuickNavigationPageObj
}

/**
 * Base test that depends on the AuthBaseTest and adds various page-related fixtures.
 * Import test and expect from this file instead of @playwright/test most of the time.
 */
export const test = base.extend<Fixtures>({
  cardDensity: ["regular", { option: true }],
  userCardType: ["card", { option: true }],
  /**
   *  Page Objects
   */
  actionCardPage: async ({ page, cardDensity }, use) => {
    const actionCardPageObj = new ActionCardPageObj(page, cardDensity)
    await actionCardPageObj.goto()
    await use(actionCardPageObj)
  },
  userCardPage: async ({ page, cardDensity, userCardType }, use) => {
    const userCardPageObj = new UserCardPageObj(page, cardDensity, userCardType)
    await userCardPageObj.goto()
    await use(userCardPageObj)
  },
  selectPage: async ({ page }, use) => {
    const selectPageObj = new SelectPageObj(page)
    await selectPageObj.goto()
    await use(selectPageObj)
  },
  multiSelectPage: async ({ page }, use) => {
    const multiSelectPageObj = new MultiSelectPageObj(page)
    await multiSelectPageObj.goto()
    await use(multiSelectPageObj)
  },
  modalPage: async ({ page }, use) => {
    const modalPageObj = new ModalPageObj(page)
    await modalPageObj.goto()
    await use(modalPageObj)
  },
  sideDrawerPage: async ({ page }, use) => {
    const sideDrawerPageObj = new SideDrawerPageObj(page)
    await sideDrawerPageObj.goto()
    await use(sideDrawerPageObj)
  },
  sideDrawerTabbedPage: async ({ page }, use) => {
    const sideDrawerTabbedPageObj = new SideDrawerTabbedPageObj(page)
    await sideDrawerTabbedPageObj.goto()
    await use(sideDrawerTabbedPageObj)
  },
  sidePanelPage: async ({ page }, use) => {
    const sidePanelPageObj = new SidePanelPageObj(page)
    await sidePanelPageObj.goto()
    await use(sidePanelPageObj)
  },
  datePickerPage: async ({ page }, use) => {
    const datePickerPageObj = new DatePickerPageObj(page)
    await datePickerPageObj.goto()
    await use(datePickerPageObj)
  },
  inputPage: async ({ page }, use) => {
    const inputPageObj = new InputPageObj(page)
    await inputPageObj.goto()
    await use(inputPageObj)
  },
  segmentedControlPage: async ({ page }, use) => {
    const segmentedControlPageObj = new SegmentedControlPageObj(page)
    await segmentedControlPageObj.goto()
    await use(segmentedControlPageObj)
  },
  tablePage: async ({ page }, use) => {
    const tablePageObj = new TablePageObj(page)
    await tablePageObj.goto()
    await use(tablePageObj)
  },
  loadingSpinnerPage: async ({ page }, use) => {
    const loadingSpinnerPageObj = new LoadingSpinnerPageObj(page)
    await loadingSpinnerPageObj.goto()
    await use(loadingSpinnerPageObj)
  },
  suspenseSpinnerPage: async ({ page }, use) => {
    const suspenseSpinnerPageObj = new SuspenseSpinnerPageObj(page)
    await suspenseSpinnerPageObj.goto()
    await use(suspenseSpinnerPageObj)
  },
  errorReferencePage: async ({ page }, use) => {
    const errorReferencePageObj = new ErrorReferencePageObj(page)
    await errorReferencePageObj.goto()
    await use(errorReferencePageObj)
  },
  notFoundPage: async ({ page }, use) => {
    const notFoundPageObj = new NotFoundPageObj(page)
    await notFoundPageObj.goto()
    await use(notFoundPageObj)
  },
  errorDisplayPage: async ({ page }, use) => {
    const errorDisplayPageObj = new ErrorDisplayPageObj(page)
    await errorDisplayPageObj.goto()
    await use(errorDisplayPageObj)
  },
  boundaryPage: async ({ page }, use) => {
    const boundaryPageObj = new BoundaryPageObj(page)
    await boundaryPageObj.goto()
    await use(boundaryPageObj)
  },
  appStatusPage: async ({ page }, use) => {
    const appStatusPageObj = new AppStatusPageObj(page)
    await appStatusPageObj.goto()
    await use(appStatusPageObj)
  },
  toggleButtonsPage: async ({ page }, use) => {
    const toggleButtonsPageObj = new ToggleButtonsPageObj(page)
    await toggleButtonsPageObj.goto()
    await use(toggleButtonsPageObj)
  },
  quickNavigationPage: async ({ page }, use) => {
    const quickNavigationPageObj = new QuickNavigationPageObj(page)
    await quickNavigationPageObj.goto()
    await use(quickNavigationPageObj)
  },
})

// We export expect here so we can import both from this file
export { expect } from "@playwright/test"
