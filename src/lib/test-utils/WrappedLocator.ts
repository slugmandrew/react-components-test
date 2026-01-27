import { expect, Locator, Page } from "@playwright/test"

// Simple type for use throughout the hierarchy
export type Container = Page | Locator

/**
 * A base class that wraps a Playwright Locator and provides common methods
 * for finding elements and performing expectations within that locator.
 */
export class WrappedLocator {
  // The root locator that this class wraps.
  protected readonly root: Locator
  // A descriptive name for the locator, used in error messages.
  protected readonly name: string

  constructor(root: Locator, name: string) {
    this.root = root
    this.name = name
  }

  /**
   * Asserts that the root locator is visible.
   */
  expectVisible = async () => await expect(this.root, `${this.name} should be visible`).toBeVisible()

  /**
   * Asserts that the root locator is not visible.
   */
  expectNotVisible = async () => await expect(this.root, `${this.name} should not be visible`).not.toBeVisible()
}
