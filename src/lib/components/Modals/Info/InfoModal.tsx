import { BaseModal, BaseModalProps } from "../BaseModal/BaseModal"
import { FC } from "react"
import { Text } from "@mantine/core"

/**
 * A basic modal component for displaying information to the user.
 * Extends all props of the Base Modal except "footer" and adds message prop.
 *
 * @param message An optional string to display a simple message. If present, will display as child of modal in a mantine Text component.
 */

type BasicModalProps = Omit<BaseModalProps, "footer"> & {
  message?: string
}

export const InfoModal: FC<BasicModalProps> = ({ message, ...rest }) => {
  const { children } = { ...rest }
  return <BaseModal {...rest}>{message ? <Text>{message}</Text> : children}</BaseModal>
}
