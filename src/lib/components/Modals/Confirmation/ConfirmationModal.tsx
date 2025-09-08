import { BaseModal, BaseModalProps } from "../BaseModal/BaseModal"
import { FC, ReactElement, ReactNode } from "react"
import { ButtonProps, Text } from "@mantine/core"
import { Button } from "../../Button/Button"

/**
 * A modal component to be used when the content within the Children prop can be acted upon.
 * Extends all props of the Base Modal except "footer" and adds props unique to itself.
 *
 * @param message An optional string to display a simple message. If present, will display as child of modal in a mantine Text component.
 * @param onConfirm A function for conditional logic to run onClick of the Confirm button.
 * @param onCancel  A function for conditional logic to run onClick of the Cancel button. Replaces onClose.
 * @param disableConfirm A boolean value which dictates the state of the confirm button.
 * @param loading An optional boolean used to display a loading spinner inside confirm button.
 * @param confirmTextOveride An optional string value to change the text on the confirm button to something more relevant to the children content.

 */

type ConfirmationModalProps = Omit<BaseModalProps, "footer" | "onClose" | "children"> &
  ({ message: string; children?: never } | { children: ReactNode; message?: never }) & {
    onConfirm: () => void
    onCancel: () => void
    disableConfirm?: boolean
    loading?: boolean
    confirmTextOverride?: string
  }

export const ConfirmationModal: FC<ConfirmationModalProps> = ({
  message,
  onConfirm,
  onCancel,
  disableConfirm = false,
  loading = false,
  confirmTextOverride = "Confirm",
  ...rest
}) => {
  const { children } = { ...rest }

  const footer: ReactElement<ButtonProps>[] = [
    <Button variant={"subtle"} onClick={onCancel}>
      Cancel
    </Button>,
    <Button variant={"filled"} onClick={onConfirm} disabled={disableConfirm} loading={loading}>
      {confirmTextOverride ? confirmTextOverride : "Confirm"}
    </Button>,
  ]

  return message ? (
    <BaseModal {...rest} onClose={onCancel} footer={footer}>
      <Text>{message}</Text>
    </BaseModal>
  ) : (
    <BaseModal {...rest} onClose={onCancel} footer={footer}>
      {children}
    </BaseModal>
  )
}
