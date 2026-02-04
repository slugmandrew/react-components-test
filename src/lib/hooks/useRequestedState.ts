import { useCallback, useState } from "react"

export type RequestedStateSetter<T> = (newState: T, force?: boolean) => void

/**
 * A custom interceptor hook for setting state only after a change request has been confirmed.
 * When used, this replaces the normal React useState hook in the consuming page. This allows you to intercept state changes to show a confirmation modal for example before actually changing the state.
 *
 * @param options
 * - initial: The initial state value.
 * - handleChangeRequest: The handleChangeRequest function from the useChangeHandling hook. This is called when you want to change the state, intercepting the state change.
 * - onStateChange: An optional callback that will be called after the new state changes. Used for side effects or additional logic when the state changes such as closing a side drawer.
 *
 * @returns [state, setState]
 * - state: The current state value.
 * - setState: The custom setter function that takes in a new state and an optional 'force' boolean. Use this instead of the normal setState function from useState.
 *      - If true, the force parameter will set the state immediately without calling handleChangeRequest.
 *      - If false or not provided, the handleChangeRequest function will be called with the state change callback.
 */
export const useRequestedState = <T>(options: {
  initial: T
  handleChangeRequest: (doStateSet: () => void) => void
  onStateChange?: (newState: T) => void
}): [state: T, setState: RequestedStateSetter<T>] => {
  const [state, setStateRaw] = useState<T>(options.initial)

  const { handleChangeRequest, onStateChange } = options

  const setState = useCallback(
    (newState: T, force?: boolean) => {
      const doSet = () => {
        setStateRaw(newState)
        if (onStateChange) onStateChange(newState)
      }

      if (force) doSet()
      else handleChangeRequest(doSet)
    },
    [setStateRaw, handleChangeRequest, onStateChange],
  )

  return [state, setState]
}
