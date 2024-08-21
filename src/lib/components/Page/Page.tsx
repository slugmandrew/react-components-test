import { Title } from "lib/main"
import { FC, ReactElement, ReactNode } from "react"
import { Box, Divider, Flex, Group, Stack, Text, TitleProps } from "@mantine/core"

type PageProps = {
  // The title of the page, which is
  title: ReactElement<TitleProps, typeof Title>
  description?: string
  leftWidgets?: ReactNode
  rightWidgets?: ReactNode
  children: ReactNode
}

/**
 * Page is a component that wraps a page in the Formpipe design system.
 */
export const Page: FC<PageProps> = ({ title, description, leftWidgets, rightWidgets, children }) => {
  return (
    <Stack>
      <Group justify={"space-between"}>
        <Group>
          {title}
          {leftWidgets && (
            <>
              <Divider orientation="vertical" />
              {leftWidgets}
            </>
          )}
        </Group>
        {rightWidgets}
      </Group>
      {description && <Text>{description}</Text>}
      {children}
    </Stack>
  )
}
