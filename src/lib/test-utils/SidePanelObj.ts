import { Locator, Page, expect } from "@playwright/test"
import { ConfirmablePanelObj } from "./ConfirmablePanelObj"

type SidePanelSide = "left" | "right"

/**
 * A test utility class for interacting with side panel components.
 * Extends ConfirmablePanelObj to include common side panel actions and collapsed rail interactions.
 * @see ConfirmablePanelObj
 */
export class SidePanelObj extends ConfirmablePanelObj {
  readonly Rail: Locator
  readonly Header: Locator
  readonly Body: Locator
  readonly Footer: Locator
  readonly ExpandButton: Locator
  readonly CollapseButton: Locator

  constructor(page: Page, root: Locator) {
    super(page, root, "SidePanel")
    this.Rail = this.root.getByTestId("side-panel-rail")
    this.Header = this.root.getByTestId("side-panel-header")
    this.Body = this.root.getByTestId("side-panel-body")
    this.Footer = this.root.getByTestId("side-panel-footer")
    this.ExpandButton = this.Rail.getByRole("button", { name: "Expand search query panel", exact: true })
    this.CollapseButton = this.Header.getByRole("button", { name: "Collapse panel", exact: true })
  }

  /**
   * Get a side panel object by its side.
   * @param page The Playwright page object
   * @param side The side of the panel: "left" or "right"
   * @returns A SidePanelObj representing the side panel
   */
  static getBySide(page: Page, side: SidePanelSide) {
    const root = page.getByTestId(`side-panel-${side}`)
    return new SidePanelObj(page, root)
  }

  /**
   * Get a side panel object by its position.
   * @param page The Playwright page object
   * @param position The position of the panel: "left" or "right"
   * @returns A SidePanelObj representing the side panel
   */
  static getByPosition(page: Page, position: SidePanelSide) {
    return SidePanelObj.getBySide(page, position)
  }

  /**
   * Checks if the side panel has the expected title.
   * @param title The expected title text
   */
  expectTitle = async (title: string) => {
    await expect(this.Header.getByText(title, { exact: true }), `${this.name} title should be ${title}`).toBeVisible()
  }

  /**
   * Checks if the collapsed rail has the expected title.
   * @param title The expected collapsed rail title text
   */
  expectRailTitle = async (title: string) => {
    await expect(this.Rail.getByText(title, { exact: true }), `${this.name} rail title should be ${title}`).toBeVisible()
  }

  /**
   * Checks if the side panel is expanded.
   */
  expectExpanded = async () => {
    await expect(this.root, `${this.name} should be expanded`).not.toHaveAttribute("data-collapsed", "true")
    await expect(this.Rail, `${this.name} rail should be hidden when expanded`).toBeHidden()
    await expect(this.Header, `${this.name} header should be visible when expanded`).toBeVisible()
    await expect(this.Body, `${this.name} body should be visible when expanded`).toBeVisible()
  }

  /**
   * Checks if the side panel is collapsed.
   */
  expectCollapsed = async () => {
    await expect(this.root, `${this.name} should be collapsed`).toHaveAttribute("data-collapsed", "true")
    await expect(this.Rail, `${this.name} rail should be visible when collapsed`).toBeVisible()
    await expect(this.Header, `${this.name} header should be hidden when collapsed`).toBeHidden()
    await expect(this.Body, `${this.name} body should be hidden when collapsed`).toBeHidden()
  }

  /**
   * Collapse the side panel by clicking the header collapse button.
   */
  collapse = async () => {
    await expect(this.CollapseButton, `${this.name} Collapse button should be enabled`).toBeEnabled()
    await this.CollapseButton.click()
    await this.expectCollapsed()
  }

  /**
   * Expand the side panel by clicking the rail expand button.
   */
  expand = async () => {
    await expect(this.ExpandButton, `${this.name} Expand button should be enabled`).toBeEnabled()
    await this.ExpandButton.click()
    await this.expectExpanded()
  }
}
