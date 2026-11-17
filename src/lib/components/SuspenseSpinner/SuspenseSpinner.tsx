import { FC, PropsWithChildren, ReactNode, Suspense } from "react"
import { Stack } from "@mantine/core"
import { LoadingSpinner, LoadingSpinnerProps } from "../LoadingSpinner/LoadingSpinner"

export type SuspenseSpinnerProps = PropsWithChildren<LoadingSpinnerProps & { fallback?: ReactNode }>

/**
 * Suspense wrapper with a centred loading fallback.
 *
 * @param children Content that may suspend while loading.
 * @param fallback Optional replacement for the default loading indicator.
 * @param color Colour passed to the default loading indicator.
 * @param label Accessible message for the default loading indicator.
 */
export const SuspenseSpinner: FC<SuspenseSpinnerProps> = ({ children, fallback, ...spinnerProps }) => (
  <Suspense
    fallback={
      fallback === undefined ? (
        <Stack p={"lg"}>
          <LoadingSpinner {...spinnerProps} />
        </Stack>
      ) : (
        fallback
      )
    }>
    {children}
  </Suspense>
)
