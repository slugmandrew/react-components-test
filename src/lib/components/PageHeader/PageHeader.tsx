import { Title } from "lib/main"
import { FC, ReactElement, ReactNode } from "react"
import { Box, Divider, Flex, Group, Stack, Text, TitleProps } from "@mantine/core"

type PageHeaderProps = {
  // The title of the page, which must be a Formpipe Title component
  title: ReactElement<TitleProps, typeof Title>
  description?: string
  leftSection?: ReactNode
  rightSection?: ReactNode
}

/**
 * PageHeader is a component that simplifies the creation of a page header, taking care of the layout and styling.
 * It is composed of a title, an optional description, and two optional sections on the left and right which are used for actions and buttons.
 */
export const PageHeader: FC<PageHeaderProps> = ({ title, description, leftSection, rightSection }) => {
  return (
    <Stack>
      <Group justify={"space-between"}>
        <Group>
          {title}
          {leftSection && (
            <>
              <Divider orientation="vertical" />
              {leftSection}
            </>
          )}
        </Group>
        {rightSection}
      </Group>
      {description && <Text>{description}</Text>}
    </Stack>
  )
}
