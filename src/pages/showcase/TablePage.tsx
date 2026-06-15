import { FC } from "react"
import { useSimpleToast } from "../../hooks/UseSimpleToast"
import { Page } from "components/Page/Page"

export const TablePage: FC = () => {
  const toast = useSimpleToast()

  return (
    <Page
      header={{
        title: "Table Showcase",
        description: "This page (does not) showcase the table component.",
        highlight: "Table",
      }}></Page>
  )
}
