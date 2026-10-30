import { Container } from "./WrappedLocator"
import { LoadingSpinnerObj } from "./LoadingSpinnerObj"

/**
 * A test utility class for checking the default Suspense loading fallback.
 * Extends LoadingSpinnerObj to reuse loading indicator assertions.
 * @see LoadingSpinnerObj
 */
export class SuspenseSpinnerObj extends LoadingSpinnerObj {
  /**
   * Get the default Suspense fallback within a page or parent locator.
   * @param container The page or parent locator containing the fallback
   */
  static get(container: Container) {
    const root = container.getByTestId("LoadingSpinner")
    return new SuspenseSpinnerObj(root)
  }
}
