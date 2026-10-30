import { FC } from "react"
import { Badge, Card, Center, Group, Stack, Text, Title } from "@mantine/core"
import { ErrorReference, ErrorReferenceData } from "../ErrorReference/ErrorReference"

export type NotFoundProps = {
  level?: "object" | "page"
  title?: string
  message?: string
  reference?: ErrorReferenceData
}

/**
 * Page or resource not-found presentation, independent of routing and HTTP libraries.
 *
 * @param level Whether the missing resource is a page or an object. Defaults to page.
 * @param title Optional replacement for the default heading.
 * @param message Optional replacement for the explanatory message.
 * @param reference Optional diagnostic reference displayed below the message.
 */
export const NotFound: FC<NotFoundProps> = ({ level = "page", title, message, reference }) => (
  <Center my={"xl"} w={"100%"} data-testid={"NotFound"}>
    <Card padding={"lg"} maw={"100%"}>
      <Stack>
        <Group justify={"space-between"}>
          <Title order={3}>{title ?? (level === "page" ? "Page Not Found" : "Not Found")}</Title>
          <Badge color={"orange"}>Warning</Badge>
        </Group>
        <Text>{message ?? `The requested ${level === "page" ? "page" : "item"} does not exist. Please check the address and try again.`}</Text>
        {reference && <ErrorReference reference={reference} />}
      </Stack>
    </Card>
  </Center>
)
