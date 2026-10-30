import { Locator, expect } from "@playwright/test"
import { Container, WrappedLocator } from "./WrappedLocator"
import { ErrorReferenceObj } from "./ErrorReferenceObj"

/**
 * A test utility class for checking page and resource not-found states.
 * @see WrappedLocator
 */
export class NotFoundObj extends WrappedLocator {
  readonly Heading: Locator
  readonly Reference: ErrorReferenceObj

  constructor(root: Locator) {
    super(root, "NotFound")
    this.Heading = this.root.getByRole("heading")
    this.Reference = ErrorReferenceObj.get(this.root)
  }

  /**
   * Get a not-found display within a page or parent locator.
   * @param container The page or parent locator containing the display
   */
  static get(container: Container) {
    const root = container.getByTestId("NotFound")
    return new NotFoundObj(root)
  }

  /**
   * Checks the not-found title.
   * @param title The expected title
   */
  expectTitle = async (title: string) => {
    await expect(this.Heading, `${this.name} title should be ${title}`).toHaveText(title)
  }
}
