import { ReactNode, ComponentProps, FC, ReactElement } from "react"
import { Divider, Group, Modal, Stack, ButtonProps } from "@mantine/core"
import { Button } from "../Button/Button"
import classes from "./BaseModal.module.css"

export type BaseModalProps = {
  title: string
  opened: boolean
  onClose: () => void
  children: ReactNode
  footer?: ReactElement<ButtonProps>[]
  autoSize?: boolean
}

/**
 * A basic modal component to be used as a foundation for building other modals from.
 * This modal is not intended to be used exclusively inside a page.
 * @param title The title of the modal which displays in the header of the modal.
 * @param opened Whether the modal is open or not.
 * @param onClose An onClose function for conditional logic.
 * @param children The main content of the modal.
 * @param footer An optional alternative to the Close button. Use to pass in custom buttons such as Confirm & Cancel.
 * @param autoSize An optional boolean value which determines if the modal width should fit it's content.
 */

export const BaseModal: FC<BaseModalProps & ComponentProps<typeof Modal>> = ({ title, opened, onClose, children, footer, autoSize, ...rest }) => (
  <Modal centered={true} withCloseButton={false} opened={opened} onClose={onClose} size={autoSize ? "auto" : "md"} {...rest}>
    <Modal.Header className={classes.modalHeader}>
      <Stack gap={"xs"}>
        <Modal.Title className={classes.modalTitle}>{title}</Modal.Title>
      </Stack>
      <Modal.CloseButton />
    </Modal.Header>
    <Stack gap={"md"}>
      <Modal.Body>{children}</Modal.Body>
      {/*Modal Footer*/}
      <Divider />
      <Group justify={"end"}>{footer ? footer : <Button onClick={onClose}>Close</Button>}</Group>
    </Stack>
  </Modal>
)
