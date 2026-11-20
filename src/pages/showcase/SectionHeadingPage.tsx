import { FC } from "react"
import { Stack } from "@mantine/core"
import { ActionCard } from "components/ActionCard/ActionCard"
import { CardGrid } from "components/CardGrid/CardGrid"
import { Page } from "components/Page/Page"
import { SectionHeading } from "components/SectionHeading/SectionHeading"
import { useSimpleToast } from "../../hooks/UseSimpleToast"

const sections = [
  {
    heading: "String",
    actions: ["Contains", "Does not contain", "Starts with", "Ends with", "Matches exactly"],
  },
  {
    heading: "Number",
    actions: ["Equals number", "Does not equal number", "Greater than", "Less than", "Between numbers"],
  },
  {
    heading: "Date",
    actions: ["Is on date", "Is before date", "Is after date", "Is between dates", "Is within last"],
  },
] as const

/**
 * This page showcases SectionHeading with groups of ActionCards to demonstrate heading navigation with a keyboard & screen reader.
 */

export const SectionHeadingPage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Page
      header={{
        title: "SectionHeading Showcase",
        description: "This page showcases SectionHeading with groups of ActionCards.",
        highlight: "SectionHeading",
      }}>
      <Stack gap={"xl"}>
        {sections.map((section) => (
          <Stack key={section.heading} gap={"sm"}>
            <SectionHeading>{section.heading}</SectionHeading>
            <CardGrid>
              {section.actions.map((action) => (
                <ActionCard
                  key={action}
                  itemText={action}
                  subtext={`${section.heading} action`}
                  icon={"arrow-right"}
                  onClick={() => toast(`${action} clicked!`)}
                />
              ))}
            </CardGrid>
          </Stack>
        ))}
      </Stack>
    </Page>
  )
}
