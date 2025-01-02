import { Button, Icon, Title } from "lib/main"
import { FC, ReactElement, ReactNode } from "react"
import { ActionIcon, Affix, Divider, Drawer, Group, Stack, Text, TitleProps } from "@mantine/core"
import { useDisclosure } from "@mantine/hooks"

type PageHeaderProps = {
  // The title of the page, which must be a Formpipe Title component
  title: ReactElement<TitleProps, typeof Title>
  description?: string
  leftSection?: ReactNode[]
  rightSection?: ReactNode[]
}

/**
 * PageHeader is a component that simplifies the creation of a page header, taking care of the layout and styling.
 * It is composed of a title, an optional description, and two optional sections on the left and right which are used for actions and buttons.
 */
export const PageHeader: FC<PageHeaderProps> = ({ title, description, leftSection, rightSection }) => {
  const [isOpen, { open, close }] = useDisclosure()

  return (
    <Stack>
      <Group justify={"space-between"}>
        <Group>
          {title}
          {leftSection && (
            <Group visibleFrom={"sm"}>
              <Divider orientation="vertical" />
              {leftSection}
            </Group>
          )}
        </Group>
        <Group visibleFrom={"sm"}>{rightSection}</Group>
      </Group>
      {description && <Text>{description}</Text>}
      {(leftSection || rightSection) && (
        <>
          <Affix position={{ bottom: 10, right: 10 }} hiddenFrom={"sm"}>
            <ActionIcon size={"xl"} variant={"filled"} onClick={open} radius={"xl"}>
              <Icon size={"md"} name={"angle-up"} />
            </ActionIcon>
          </Affix>
          <Drawer
            size={"50%"}
            position={"bottom"}
            padding={"md"}
            opened={isOpen}
            onClose={close}
            keepMounted={true}
            withCloseButton={false}
            styles={{ content: { borderTop: "1px solid var(--mantine-color-gray-3)" } }}
            overlayProps={{ backgroundOpacity: 0 }}>
            <Stack>
              {leftSection && leftSection}
              {rightSection && rightSection}
            </Stack>
          </Drawer>
        </>
      )}
    </Stack>
  )
}

const CustomGroup: FC = () => {
  return (
    <Group>
      <Button size={"sm"} variant={"filled"} leftIcon={"plus"}>
        Upload
      </Button>
    </Group>
  )
}
