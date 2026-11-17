import { AppStatusObj } from "./AppStatusObj"
import { NotFoundObj } from "./NotFoundObj"
import { Container } from "./WrappedLocator"
import { ErrorDisplayObj } from "./ErrorDisplayObj"
import { SuspenseSpinnerObj } from "./SuspenseSpinnerObj"

/**
 * A test utility class composing the shared error, authentication, not-found and loading boundary states.
 * Custom renderError content should use the application's own test objects.
 * @see ErrorDisplayObj
 * @see SuspenseSpinnerObj
 */
export class BoundaryObj {
  readonly Error: ErrorDisplayObj
  readonly Status: AppStatusObj
  readonly NotFound: NotFoundObj
  readonly Loading: SuspenseSpinnerObj

  constructor(container: Container) {
    this.Error = ErrorDisplayObj.get(container)
    this.Status = AppStatusObj.get(container)
    this.NotFound = NotFoundObj.get(container)
    this.Loading = SuspenseSpinnerObj.get(container)
  }

  /**
   * Retries the failed content using the default error display.
   */
  retry = async () => {
    await this.Error.retry()
  }

  /**
   * Checks that the default error display is visible.
   */
  expectError = async () => {
    await this.Error.expectVisible()
  }

  /**
   * Checks that the default error display has been cleared.
   */
  expectRecovered = async () => {
    await this.Error.expectNotVisible()
  }
}
