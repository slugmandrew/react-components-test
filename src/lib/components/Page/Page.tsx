import { FC, ReactNode } from "react"
import { Stack } from "@mantine/core"
import { useDocumentTitle } from "@mantine/hooks"
import { FormpipeSize, PageHeader, PageHeaderProps, useGlobalStore } from "../../main"

type PageProps = {
  header: PageHeaderProps
  title?: string
  gap?: FormpipeSize
  children?: ReactNode
}

/**
 * A Page component to be used at the top level of each page with all other content contained within it.
 * Is responsible for setting the Document Title, wrapping content with a Stack with consistent gap value and the Page Header.
 * Page should be used and preferred in most cases, however if custom rendering of a page header component is needed (DocumentDefinitionDetails page & GroupForm for example),
 * use BasePage instead.
 * @param title - The title of the Document / what is shown in the browser tab. This will also be displayed in the Page Header.
 * @param header - An object to define what goes into the Page Header with the following properties:
 *   - headerTitle - Optional. Used to override the value passed in to pageTitle. Use when you want different text in the Page Header vs the document title. E.G. Dashboard page.
 *   - highlight - Optional. Determines which part of the page title will be highlighted. If not defined will default to the second word in the title.
 *   - leftSection - Optional. An array of React nodes, E.G. buttons, that will render next to the page title.
 *   - rightSection - Optional. An array of React nodes, E.G. buttons, that will render on the far right of the page title.
 *   - secondaryActions - Optional. An array of menu items that will render in a kebab menu on the far right of the page title.
 * @param gap - Optional. The size of the gap given to the surrounding Mantine stack. Will default to "lg" if not provided.
 * @param children - Optional. Any additional page content.
 */
export const Page: FC<PageProps> = ({ title, header, gap, children }) => {
  const { currentAppName } = useGlobalStore()
  useDocumentTitle(`${title ?? header.title} - ${currentAppName ? currentAppName : "Lasernet Group"}`)

  return (
    <Stack gap={gap ?? "lg"}>
      <PageHeader {...header} highlight={header.highlight ?? 1} />
      {children}
    </Stack>
  )
}

type SimplePage = {
  pageTitle: string
  children?: ReactNode
}

/**
 * A simple component for wrapping a custom page header component for purposes of setting the Document Title.
 * Prefer Page component where possible.
 * @param pageTitle - The title of the Document / what is shown in the browser tab.
 * @param children - Optional. Any additional page content.
 */
export const SimplePage: FC<SimplePage> = ({ pageTitle, children }) => {
  const { currentAppName } = useGlobalStore()
  useDocumentTitle(`${pageTitle} - ${currentAppName ? currentAppName : "Lasernet Group"}`)

  return <Stack gap={"lg"}>{children}</Stack>
}
