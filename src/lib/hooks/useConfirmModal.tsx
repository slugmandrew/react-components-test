import React, { ReactNode, useCallback, useMemo, useState } from "react"
import { Text } from "@mantine/core"
import { ConfirmationModal } from "../components/ConfirmationModal/ConfirmationModal"
import { InfoModal } from "../components/InfoModal/InfoModal"

/**
 * Hook to replace window.confirm calls and present a nice modal.
 *
 * This could be replaced eventually with Mantine's modal manager, but will improve confirms for now.
 */
export function useConfirmModal(): { confirm: (message: string, action: () => void, customCancel: () => void) => void; confirmModal: ReactNode } {
  const [message, setMessage] = useState<string>()
  const [action, setAction] = useState<() => void>()
  const [customCancel, setCustomCancel] = useState<() => void>()

  const confirm = useCallback(
    (message: string, action: () => void, customCancel: () => void) => {
      setMessage(message)
      setAction(() => action)
      setCustomCancel(() => customCancel)
    },
    [setMessage, setAction],
  )

  const reset = useCallback(() => {
    setMessage(undefined)
    setAction(undefined)
    setCustomCancel(undefined)
  }, [setMessage, setAction])

  const customCancelFunc = useCallback(() => {
    if (customCancel) {
      customCancel()
      reset()
    }
  }, [customCancel, reset])

  const confirmModal = useMemo<ReactNode>(() => {
    if (message && action)
      return (
        <ConfirmationModal
          title={"Are you sure?"}
          onConfirm={() => {
            action()
            reset()
          }}
          onCancel={customCancel ? customCancelFunc : reset}
          opened={true}
          message={message}
        />
      )

    return null
  }, [message, action, customCancel, customCancelFunc, reset])

  return useMemo(
    () => ({
      confirm,
      confirmModal,
    }),
    [confirm, confirmModal],
  )
}

export function useInfoModal(): { show: (title: string, message: string) => void; infoModal: ReactNode } {
  const [title, setTitle] = useState<string>()
  const [message, setMessage] = useState<string>()

  const show = useCallback(
    (title: string, message: string) => {
      setTitle(title)
      setMessage(message)
    },
    [setMessage],
  )

  const reset = useCallback(() => {
    setTitle(undefined)
    setMessage(undefined)
  }, [setMessage])

  const infoModal = useMemo<ReactNode>(() => {
    if (message && title)
      return (
        <InfoModal title={title} onClose={reset} opened={true}>
          <Text>{message}</Text>
        </InfoModal>
      )

    return null
  }, [reset, title, message])

  return useMemo(
    () => ({
      show,
      infoModal,
    }),
    [show, infoModal],
  )
}
