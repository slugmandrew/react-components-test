import { ReactNode, ComponentProps, FC, ReactElement } from "react"
import { Divider, Group, Modal, Stack, Text, ButtonProps, MantineSize } from "@mantine/core"
import { Button } from "../../Button/Button"
import classes from "./BaseModal.module.css"

/**
 * A basic modal component to be used as a foundation for building other modals from.
 * This modal is not intended to be used exclusively inside a page.
 *
 * @param title The title of the modal which displays in the header of the modal.
 * @param subtitle The subtitle of modal which displays below the header.
 * @param opened Whether the modal is open or not.
 * @param onClose An onClose function for conditional logic.
 * @param children The main content of the modal.
 * @param footer An optional alternative to the Close button. Use to pass in custom buttons such as Confirm & Cancel.
 * @param autoSize An optional boolean value which determines if the modal width should fit it's content.
 *
 */

export type BaseModalProps = {
  title: string
  subtitle?: string
  opened: boolean
  onClose: () => void
  children: ReactNode
  footer?: ReactElement<ButtonProps>[]
  autoSize?: boolean
}

export const BaseModal: FC<BaseModalProps & ComponentProps<typeof Modal>> = ({ title, subtitle, opened, onClose, children, footer, autoSize, ...rest }) => (
  <Modal
    centered={true}
    withCloseButton={false}
    opened={opened}
    onClose={onClose}
    size={autoSize ? "auto" : "md"}
    {...rest}
    classNames={{
      header: classes.modalHeader,
      title: classes.modalTitle,
    }}>
    <Modal.Header>
      <Stack gap={"xs"}>
        <Modal.Title>{title}</Modal.Title>
        {subtitle && <Text c="dimmed">{subtitle}</Text>}
      </Stack>
      <Modal.CloseButton />
    </Modal.Header>
    <Stack gap={"md"}>
      <Modal.Body>{children}</Modal.Body>
      {/*Modal Footer*/}
      <Divider />
      <Group justify={"end"} gap={"xs"}>
        {footer ? footer : <Button onClick={onClose}>Close</Button>}
      </Group>
    </Stack>
  </Modal>
)
