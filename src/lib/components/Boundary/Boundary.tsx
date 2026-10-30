import { FC, ErrorInfo, PropsWithChildren, ReactNode, useMemo } from "react"
import { ErrorBoundary, FallbackProps } from "react-error-boundary"
import { AppStatus } from "../AppStatus/AppStatus"
import { ErrorDisplay } from "../ErrorDisplay/ErrorDisplay"
import { ErrorReferenceData } from "../ErrorReference/ErrorReference"
import { NotFound } from "../NotFound/NotFound"
import { SuspenseSpinner } from "../SuspenseSpinner/SuspenseSpinner"

export type BoundaryErrorKind = "unexpected" | "forbidden" | "not-found" | "unauthorised" | "rethrow"

export type BoundaryProps = PropsWithChildren<{
  title?: string
  message?: string
  resetKeys?: unknown[]
  onReset?: () => void
  onError?: (error: Error, info: ErrorInfo) => void
  classifyError?: (error: unknown) => BoundaryErrorKind
  getErrorReference?: (error: unknown) => Omit<ErrorReferenceData, "timestamp"> | undefined
  retryLabel?: string
  onUnauthorised?: () => void
  unauthorisedMessage?: string
  unauthorisedActionLabel?: string
  renderError?: (props: FallbackProps) => ReactNode
  loadingFallback?: ReactNode
}>

/**
 * Error boundary with shared loading, error and recovery presentation.
 * Applications classify errors and supply recovery callbacks; no transport or authentication SDK is assumed.
 *
 * @param children Content protected by the boundary.
 * @param title Heading for unexpected errors.
 * @param message Message for unexpected errors.
 * @param resetKeys Values whose changes reset the boundary, such as the current route.
 * @param onReset Optional callback for resetting failed queries.
 * @param onError Optional error-reporting callback.
 * @param classifyError Selects the fallback or rethrows to an outer boundary. Defaults to unexpected.
 * @param getErrorReference Supplies safe diagnostic fields for unexpected and not-found errors. The boundary adds a stable timestamp.
 * @param retryLabel Label for retrying unexpected errors. Defaults to Try again.
 * @param onUnauthorised Explicit user action for authentication recovery; never invoked automatically.
 * @param unauthorisedMessage Message displayed for unauthorised errors.
 * @param unauthorisedActionLabel Label for authentication recovery. Defaults to Try again.
 * @param renderError Optional complete replacement for the classified fallback.
 * @param loadingFallback Optional replacement for the default Suspense fallback.
 */
export const Boundary: FC<BoundaryProps> = ({ children, resetKeys, onReset, onError, renderError, loadingFallback, ...fallbackOptions }) => (
  <ErrorBoundary
    resetKeys={resetKeys}
    onReset={onReset}
    onError={onError}
    fallbackRender={renderError ?? ((props) => <BoundaryFallback {...props} {...fallbackOptions} />)}>
    <SuspenseSpinner fallback={loadingFallback}>{children}</SuspenseSpinner>
  </ErrorBoundary>
)

const BoundaryFallback: FC<FallbackProps & BoundaryProps> = ({
  error,
  resetErrorBoundary,
  title,
  message,
  classifyError,
  getErrorReference,
  retryLabel,
  onUnauthorised,
  unauthorisedMessage = "Your session has expired. Please sign in again.",
  unauthorisedActionLabel,
}) => {
  const timestamp = useMemo(() => new Date().toISOString(), [error])
  const kind = classifyError?.(error) ?? "unexpected"

  if (kind === "rethrow") throw error
  if (kind === "unauthorised") return <AppStatus error message={unauthorisedMessage} onRetry={onUnauthorised} actionLabel={unauthorisedActionLabel} />
  if (kind === "forbidden") return <ErrorDisplay title={"Access Denied"} message={"You don't have permission to view this resource."} />

  const details = getErrorReference?.(error)
  const reference = details ? { ...details, timestamp } : undefined
  if (kind === "not-found") return <NotFound level={"object"} reference={reference} />
  return <ErrorDisplay title={title} message={message} reference={reference} onRetry={resetErrorBoundary} retryLabel={retryLabel} />
}
