import { BaseModal, BaseModalProps } from "../BaseModal"
import { FC } from "react"
import { Text } from "@mantine/core"

type BasicModalProps = Omit<BaseModalProps, "footer"> & {
  message?: string
}

/**
 * A basic modal component for displaying information to the user.
 * Extends all props of the Base Modal except "footer" and adds message prop.
 * @param message An optional string to display a simple message. If present, will display as child of modal in a mantine Text component.
 * @param children The main content of the modal.
 * @param rest Props extended from BaseModalProps. Title, Opened, onClose, Autosize.
 */

export const InfoModal: FC<BasicModalProps> = ({ message, children, ...rest }) => {
  return <BaseModal {...rest}>{message ? <Text>{message}</Text> : children}</BaseModal>
}
