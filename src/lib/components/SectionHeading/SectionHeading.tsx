import React, { FC, ReactNode } from "react"
import { Title, MantineSize } from "@mantine/core"

/**
 * SectionHeading component for displaying semantically correct section headings with consistent styling.
 * @param children The text to display. We use children as it's more natural for text content.
 * @param paddingTop Optional. The padding to apply to the section heading. Defaults to 0.
 * @param order Optional. The semantic order of the heading, e.g., 2 for <h2> tags. Defaults to 2 to render <h2> elements as the vast majority of SectionHeadings are used in pages that have h1's already and don't typically need nested headings.
 */

export const SectionHeading: FC<{ children: ReactNode; paddingTop?: MantineSize; order?: 2 | 3 | 4 | 5 | 6 }> = ({ children, paddingTop, order }) => (
  <Title order={order ? order : 2} size={"sm"} pt={paddingTop} fw={"bold"} styles={{ root: { textTransform: "uppercase" } }}>
    {children}
  </Title>
)
