import { FC, useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"
import { Box, Group, List, Stack, Switch, Tabs, Text, TextInput } from "@mantine/core"
import { PageHeaderProps } from "../PageHeader/PageHeader"
import { Button } from "../Button/Button"
import { Icon } from "../Icon/Icon"
import { Header } from "../Header/Header"
import { Sidebar } from "../Sidebar/Sidebar"
import { SideDrawerTabbed } from "../SideDrawerTabbed/SideDrawerTabbed"
import { sidebarNavItems } from "../../../storybook/mixins"
import { SideDrawer } from "../SideDrawer/SideDrawer"
import DummyPDF from "../../../storybook/assets/dummy.pdf"
import BurlingtonAdvice from "../../../storybook/assets/burlington-advice.png"
import {
  mockBottomLinkItem,
  MockHeaderActions,
  MockHeaderSignIn,
  MockLink,
  mockLinkPropName,
  MockLinkProps,
  MockRouterProvider,
  useMockRouter,
} from "../../../storybook/mocks"
import MockLogoLightMode from "../../../storybook/assets/Lasernet-Archive-Logo-Primary-Dark.svg"
import MockLogoDarkMode from "../../../storybook/assets/Lasernet-Archive-Logo-Off-White.svg"
import { AppLayout } from "./AppLayout"
import {
  GridExample3Items,
  GridExample6Items,
  SimpleGridExample3Items,
  SimpleGridExample6Items,
  SimpleGridExample9Items,
} from "../ActionCard/ActionCard.stories"
import { UserCardGrid } from "../UserCard/UserCard.stories"
import { FormExample } from "../forms/Forms.stories"
import { CheckboxCardGroup } from "../CheckboxCardGroup/CheckboxCardGroup"
import { CheckboxCard } from "../CheckboxCard/CheckboxCard"
import { useSideDrawer } from "../../hooks/useSideDrawer"
import { useGlobalStore } from "../../hooks/useGlobalStore"
import { Page } from "components/Page/Page"
import { SidePanel } from "components/SidePanel/SidePanel"
import { Title } from "components/Title/Title"
import { DocumentViewer } from "components/DocumentViewer/DocumentViewer"
import { DocumentPagination } from "components/DocumentPagination/DocumentPagination"

/** Mock footer */
const MockFooter: FC = () => (
  <Group h={"100%"} px={40} style={{ alignContent: "center" }}>
    <Text size={"xs"}>Test footer | software version: X.XX.XX</Text>
  </Group>
)

const DrawerContent: FC = () => (
  <Stack gap={"md"}>
    {Array.from({ length: 25 }, (_, i) => (
      <Text ff={"monospace"}>Side Drawer Content {i + 1}</Text>
    ))}
  </Stack>
)

const SidePanelSimplePage: FC = () => (
  <Page
    header={{
      title: "Simple Page with Side Panel",
      highlight: "Page",
    }}
    leftPanel={
      <SidePanel
        title="Filters"
        side="left"
        width={400}
        footer={{
          content: (
            <Group grow>
              <Button>Footer Button</Button>
            </Group>
          ),
        }}>
        <Stack>
          <Text size="sm">These filters remain in the page flow.</Text>
          <Button variant="outline">Apply filters</Button>
          <Stack gap={"md"}>
            {Array.from({ length: 25 }, (_, i) => (
              <Text ff={"monospace"}>Side Panel Content {i + 1}</Text>
            ))}
          </Stack>
        </Stack>
      </SidePanel>
    }
    children={
      <Stack>
        <Text>This main content column moves with the page header when panels are present.</Text>
        <Box h={260} bg="var(--mantine-color-gray-light)" />
      </Stack>
    }
  />
)

const SideDrawerSimpleButton: FC = () => {
  const { toggle } = useSideDrawer("simple", "right")
  return (
    <Page header={{ ...MockPageHeaderProps }}>
      <Button variant={"outline"} onClick={toggle}>
        Drawer Button
      </Button>
      <SideDrawer name={"simple"} location={"right"} title={"Side Drawer"}>
        <DrawerContent />
      </SideDrawer>
    </Page>
  )
}

const exampleDocumentIds = ["123", "124", "125"]

const SideDrawerDocumentViewerPDFButton: FC<{ data: Blob }> = ({ data }) => {
  const { toggle } = useSideDrawer("simple", "right")
  const [highlighting, setHighlighting] = useState(true)

  const [currentDocumentIndex, setCurrentDocumentIndex] = useState(0)
  const selectedDocumentId = exampleDocumentIds[currentDocumentIndex]
  const previousDocument = () => setCurrentDocumentIndex((index) => Math.max(0, index - 1))
  const nextDocument = () => setCurrentDocumentIndex((index) => Math.min(exampleDocumentIds.length - 1, index + 1))

  return (
    <Page header={{ ...MockPageHeaderProps }}>
      <Group>
        <Button variant={"outline"} onClick={toggle}>
          Open PDF Viewer
        </Button>
        <Switch label={"Highlight search words"} checked={highlighting} onChange={(event) => setHighlighting(event.currentTarget.checked)} />
      </Group>
      <SideDrawerTabbed
        expandable
        name={"simple"}
        location={"right"}
        tabs={[
          {
            id: "doc",
            title: "Document Viewer",
            content: <DocumentViewer data={data} contentType={"application/pdf"} highlightTerms={highlighting ? ["Formpipe"] : undefined} />,
            removePadding: true,
          },
          { id: "other1", title: "Another Tab", content: <Text>This is just another tab. You had to look, didn't you?</Text> },
          { id: "other2", title: "Another Tab", content: <Text>Seriously? There's nothing to see here.</Text> },
        ]}
        mainTabControl={
          <DocumentPagination
            documentsIds={exampleDocumentIds}
            currentDocumentIndex={currentDocumentIndex}
            prevFunc={previousDocument}
            prevDisabled={currentDocumentIndex === 0}
            nextFunc={nextDocument}
            nextDisabled={currentDocumentIndex === exampleDocumentIds.length - 1}
          />
        }
      />
    </Page>
  )
}

const SideDrawerDocumentViewerPNGButton: FC<{ data: Blob }> = ({ data }) => {
  const { toggle } = useSideDrawer("simple", "right")

  const [currentDocumentIndex, setCurrentDocumentIndex] = useState(0)
  const selectedDocumentId = exampleDocumentIds[currentDocumentIndex]
  const previousDocument = () => setCurrentDocumentIndex((index) => Math.max(0, index - 1))
  const nextDocument = () => setCurrentDocumentIndex((index) => Math.min(exampleDocumentIds.length - 1, index + 1))

  return (
    <Page header={{ ...MockPageHeaderProps }}>
      <Button variant={"outline"} onClick={toggle}>
        Open Image Viewer
      </Button>
      <SideDrawerTabbed
        name={"simple"}
        location={"right"}
        tabs={[
          {
            id: "doc",
            title: `Document ${selectedDocumentId}`,
            // Reuse the scan for each stub document; remount to reset its zoom and position.
            content: <DocumentViewer key={selectedDocumentId} data={data} contentType={"image/png"} />,
            removePadding: true,
          },
          { id: "other1", title: "Another Tab", content: <Text>This is just another tab. You had to look, didn't you?</Text> },
          { id: "other2", title: "Another Tab", content: <Text>Seriously? There's nothing to see here.</Text> },
        ]}
        mainTabControl={
          <DocumentPagination
            documentsIds={exampleDocumentIds}
            currentDocumentIndex={currentDocumentIndex}
            prevFunc={previousDocument}
            prevDisabled={currentDocumentIndex === 0}
            nextFunc={nextDocument}
            nextDisabled={currentDocumentIndex === exampleDocumentIds.length - 1}
          />
        }
      />
    </Page>
  )
}

const SideDrawerWithFooterButton: FC = () => {
  const { toggle, close } = useSideDrawer("with-footer", "right")
  return (
    <>
      <Button variant={"outline"} onClick={toggle}>
        Drawer On Right
      </Button>
      <SideDrawer
        name={"with-footer"}
        location={"right"}
        title={"Side Drawer"}
        pinnable
        footer={{
          content: (
            <Group grow w={"100%"}>
              <Button variant={"outline"} onClick={close}>
                Reset
              </Button>
              <Button variant={"filled"} onClick={close}>
                Close
              </Button>
            </Group>
          ),
        }}>
        <DrawerContent />
      </SideDrawer>
    </>
  )
}

const SideDrawerWithSubtleHeaderAndFooterButton: FC = () => {
  const { toggle, close } = useSideDrawer("with-subtle-header-footer", "right")
  return (
    <>
      <Button variant={"outline"} onClick={toggle}>
        Drawer With Subtle Header And Footer
      </Button>
      <SideDrawer
        name={"with-subtle-header-footer"}
        location={"right"}
        title={"Side Drawer"}
        subtleHeader
        footer={{
          content: (
            <Group grow w={"100%"}>
              <Button variant={"outline"} onClick={close}>
                Reset
              </Button>
              <Button variant={"filled"} onClick={close}>
                Close
              </Button>
            </Group>
          ),
          subtle: true,
        }}>
        <DrawerContent />
      </SideDrawer>
    </>
  )
}

const SideDrawerOnLeftButton: FC = () => {
  const { toggle } = useSideDrawer("left", "left")
  return (
    <>
      <Button variant={"outline"} onClick={toggle}>
        Drawer On Left
      </Button>
      <SideDrawer name={"left"} location={"left"} title={"Side Drawer"} pinnable>
        <DrawerContent />
      </SideDrawer>
    </>
  )
}

const SideDrawerTabbedButton: FC = () => {
  const { toggle, close } = useSideDrawer("tabbed", "right")
  return (
    <Page header={{ ...MockPageHeaderProps }}>
      <Button variant={"outline"} onClick={toggle}>
        Side Drawer Tabbed
      </Button>
      <SideDrawerTabbed
        name={"tabbed"}
        location={"right"}
        expandable
        pinnable
        tabs={[
          {
            id: "tab1",
            title: "Tab 1 Title",
            content: <Text>Tab 1 Content</Text>,
            footer: {
              content: (
                <Group grow w={"100%"}>
                  <Text>Tab 1 Footer</Text>
                </Group>
              ),
              subtle: true,
            },
          },
          { id: "tab2", title: "Tab 2 Title", content: <Text>Tab 2 Content</Text> },
          {
            id: "tab3",
            title: "Tab 3 Longer Title",
            content: (
              <Stack>
                {Array.from({ length: 25 }, (_, i) => (
                  <Text>Tab 3 Content {i + 1}</Text>
                ))}
              </Stack>
            ),
            footer: {
              content: (
                <Group grow w={"100%"}>
                  <Button variant={"outline"} onClick={close}>
                    Reset
                  </Button>
                  <Button variant={"filled"} onClick={close}>
                    Close
                  </Button>
                </Group>
              ),
              subtle: false,
            },
          },
        ]}
      />
    </Page>
  )
}

const SideDrawerCheckboxCardButton: FC = () => {
  const { toggle } = useSideDrawer("checkbox-cards", "right")
  return (
    <Page header={{ ...MockPageHeaderProps }}>
      <Button variant={"outline"} onClick={toggle}>
        Drawer With Checkbox Cards
      </Button>
      <SideDrawer name={"checkbox-cards"} location={"right"} title={"Side Drawer"} pinnable>
        <Stack>
          <CheckboxCard label="Lasernet Checkbox Card" description="Lasernet Checkbox Card description example text" />
          <CheckboxCard label="Lasernet Checkbox Card" description="Lasernet Checkbox Card description example text" />
          <CheckboxCard label="Lasernet Checkbox Card" description="Lasernet Checkbox Card description example text" />
        </Stack>
      </SideDrawer>
    </Page>
  )
}

const SideDrawerFormFieldsButton: FC = () => {
  const { toggle } = useSideDrawer("form-fields", "right")
  return (
    <Page header={{ ...MockPageHeaderProps }}>
      <Button variant={"outline"} onClick={toggle}>
        Drawer With Form Fields
      </Button>
      <SideDrawerTabbed
        name={"form-fields"}
        location={"right"}
        tabs={[
          {
            id: "Form Fields",
            title: "Form Fields",
            content: (
              <Stack>
                <TextInput label="Lasernet Text Input" description="Lasernet Text Input description example text" />
                <TextInput label="Lasernet Text Input" description="Lasernet Text Input description example text" />
                <TextInput label="Lasernet Text Input" description="Lasernet Text Input description example text" />
              </Stack>
            ),
          },
        ]}></SideDrawerTabbed>
    </Page>
  )
}

const ManageDrawerButton: FC = () => {
  const { toggle } = useSideDrawer("manage", "right")
  return (
    <>
      <Button variant={"outline"} onClick={toggle}>
        Manage Drawer
      </Button>
      <SideDrawerTabbed
        name={"manage"}
        location={"right"}
        expandable
        pinnable
        tabs={[
          { id: "tab1", title: "Preview", content: <Text>Preview Content</Text> },
          { id: "tab2", title: "Metadata", content: <Text>Metadata Content</Text> },
          { id: "tab3", title: "JobInfos", content: <Text>JobInfos Content</Text> },
          { id: "tab4", title: "Item Lines", content: <Text>Item Lines Content</Text> },
          { id: "tab5", title: "Attachments", content: <Text>Attachments Content</Text> },
        ]}
      />
    </>
  )
}

const KeepDrawerButton: FC = () => {
  const { toggle } = useSideDrawer("keep", "right")
  return (
    <>
      <Button variant={"outline"} onClick={toggle}>
        Keep Drawer
      </Button>
      <SideDrawerTabbed
        name={"keep"}
        location={"right"}
        expandable
        tabs={[
          { id: "tab1", title: "Preview", content: <Text>Preview Content</Text> },
          { id: "tab2", title: "Key Data", content: <Text>Key Data Content</Text> },
          { id: "tab3", title: "Line Items", content: <Text>Line Items Content</Text> },
          { id: "tab4", title: "Notes", content: <Text>Notes Content</Text> },
        ]}
      />
    </>
  )
}

const MockPageHeaderProps: PageHeaderProps = {
  title: "Welcome Drew, what would you like to do today?",
  highlight: "drew",
  leftSection: [<TextInput variant={"outline"} leftSection={<Icon name={"magnifying-glass"} />} placeholder={"Search..."} />],
  rightSection: [<SideDrawerWithFooterButton />, <Button>Main Button</Button>],
  secondaryActions: [
    { icon: "gears", label: "Settings", onClick: () => alert("Settings clicked") },
    { icon: "info", label: "Information", onClick: () => alert("Information clicked") },
  ],
}

/** Mock page content */
const MockPage: FC = () => (
  <Page header={{ ...MockPageHeaderProps }}>
    <List>
      {Array.from({ length: 50 }, (_, i) => (
        <List.Item>Glorious Content {i + 1}</List.Item>
      ))}
    </List>
  </Page>
)

const meta = {
  title: "Lasernet/AppLayout",
  component: AppLayout,
  parameters: {
    layout: "center",
  },
  args: {
    header: "MockHeaderActionIcons",
    sidebar: "MockSidebar",
    footer: "MockFooter",
    children: "MockPage",
  },
  argTypes: {
    header: {
      control: { type: "select" },
      description: "Header component to be rendered",
      options: ["MockHeaderActionIcons", "MockHeaderSignIn"],
      mapping: {
        MockHeaderActionIcons: (
          <Header<MockLinkProps>
            LinkComponent={MockLink}
            linkPropName={mockLinkPropName}
            logoLinkPath={"/home"}
            customConfig={{
              logoLightModeSrc: MockLogoLightMode,
              logoDarkModeSrc: MockLogoDarkMode,
              logoAlt: "Lasernet Keep logo",
            }}
            rightSection={MockHeaderActions}
          />
        ),
        MockHeaderSignIn: (
          <Header<MockLinkProps>
            LinkComponent={MockLink}
            linkPropName={mockLinkPropName}
            logoLinkPath={"/home"}
            title={<Title subtitle={true}>Lasernet Archive</Title>}
            rightSection={MockHeaderSignIn}
            showHamburger={false}
          />
        ),
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    sidebar: {
      control: { type: "select" },
      description: "Sidebar component to be rendered",
      options: ["None", "MockSidebar"],
      mapping: {
        None: undefined,
        MockSidebar: (
          <Sidebar<MockLinkProps>
            LinkComponent={MockLink}
            linkPropName={mockLinkPropName}
            activePath={"/home"}
            items={sidebarNavItems}
            bottomLinkItem={mockBottomLinkItem}
          />
        ),
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    footer: {
      control: { type: "select" },
      description: "Footer component to be rendered",
      options: ["None", "MockFooter"],
      mapping: {
        None: undefined,
        MockFooter: <MockFooter />,
      },
      table: {
        type: { summary: "ReactNode" },
      },
    },
    children: {
      control: { type: "select" },
      options: ["None", "MockPage"],
      mapping: {
        None: undefined,
        MockPage: <MockPage />,
      },
      description: "The page content to be displayed within the App Shell",
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
  decorators: [
    (Story) => {
      return (
        <MockRouterProvider activePath={"/home"}>
          <Story />
        </MockRouterProvider>
      )
    },
  ],
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof AppLayout>

/**
 * All Elements
 */
export const AllElements: Story = {
  args: {
    header: "MockHeaderActionIcons",
    sidebar: "MockSidebar",
    footer: "MockFooter",
    children: "MockPage",
  },
}

/**
 * Header Only
 */
export const HeaderOnly: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderSignIn",
    children: "MockPage",
  },
}

/**
 * Header And Sidebar
 */
export const HeaderAndSidebar: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: "MockPage",
  },
  decorators: [
    (Story, ctx) => {
      const { activePath } = useMockRouter()
      return (
        <Story
          args={{
            ...ctx.args,
            sidebar: ctx.args.sidebar ? (
              <Sidebar
                LinkComponent={MockLink}
                linkPropName={mockLinkPropName}
                activePath={activePath}
                items={sidebarNavItems.slice(0, 5)}
                bottomLinkItem={mockBottomLinkItem}
              />
            ) : null,
          }}
        />
      )
    },
  ],
}

/**
 * Header And Footer
 */
export const HeaderAndFooter: Story = {
  args: {
    sidebar: "None",
    footer: "MockFooter",
    header: "MockHeaderSignIn",
    children: "MockPage",
  },
}

export const SideDrawerSimple: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: <SideDrawerSimpleButton />,
  },
}

export const SideDrawerWithDocumentViewerPDF: Story = {
  loaders: [
    async () => ({
      data: await fetch(DummyPDF).then((response) => response.blob()),
    }),
  ],
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
  },
  render: (args, { loaded }) => {
    if (!(loaded.data instanceof Blob)) {
      throw new Error("Expected the PDF loader to return a Blob")
    }
    return (
      <AppLayout {...args}>
        <SideDrawerDocumentViewerPDFButton data={loaded.data} />
      </AppLayout>
    )
  },
}

export const SideDrawerWithDocumentViewerPNG: Story = {
  beforeEach: () => {
    useGlobalStore.getState().setActiveRightPanel(undefined)
    // The interaction opens a global drawer; release it when leaving the story.
    return () => useGlobalStore.getState().setActiveRightPanel(undefined)
  },
  loaders: [
    async () => ({
      data: await fetch(BurlingtonAdvice).then((response) => response.blob()),
    }),
  ],
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
  },
  render: (args, { loaded }) => {
    if (!(loaded.data instanceof Blob)) {
      throw new Error("Expected the image loader to return a Blob")
    }
    return (
      <AppLayout {...args}>
        <SideDrawerDocumentViewerPNGButton data={loaded.data} />
      </AppLayout>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Open Image Viewer" }))
    const drawer = await within(canvasElement.ownerDocument.body).findByTestId("side-drawer-right-primary")
    const panel = within(drawer)
    const previous = panel.getByRole("button", { name: "Previous document" })
    const next = panel.getByRole("button", { name: "Next document" })

    await expect(panel.getByText("Document 1 of 3")).toBeInTheDocument()
    await expect(previous).toBeDisabled()
    await expect(next).toBeEnabled()
    await userEvent.click(next)
    await expect(panel.getByText("Document 2 of 3")).toBeInTheDocument()
    await expect(panel.getByText("Document 124")).toBeInTheDocument()
    await expect(previous).toBeEnabled()
    await userEvent.click(next)
    await expect(panel.getByText("Document 3 of 3")).toBeInTheDocument()
    await expect(panel.getByText("Document 125")).toBeInTheDocument()
    await expect(next).toBeDisabled()
    await userEvent.click(previous)
    await expect(panel.getByText("Document 2 of 3")).toBeInTheDocument()
    await expect(next).toBeEnabled()
    await userEvent.click(previous)
    await expect(panel.getByText("Document 1 of 3")).toBeInTheDocument()
    await expect(panel.getByText("Document 123")).toBeInTheDocument()
    await expect(previous).toBeDisabled()
  },
}

export const SideDrawerWithFooter: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: <SideDrawerWithFooterButton />,
  },
}

export const SideDrawerOnLeft: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <Group>
          <SideDrawerOnLeftButton />
          <SideDrawerWithFooterButton />
        </Group>
      </Page>
    ),
  },
}

export const SideDrawerWithSubtle: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: <SideDrawerWithSubtleHeaderAndFooterButton />,
  },
}

export const SideDrawerWithTabs: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: <SideDrawerTabbedButton />,
  },
}

export const SideDrawerWithCheckboxCards: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: <SideDrawerCheckboxCardButton />,
  },
}

export const SideDrawerWithFormFields: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: <SideDrawerFormFieldsButton />,
  },
}

export const SideDrawersForProducts: Story = {
  args: {
    sidebar: "None",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <Text>Do all the required tabs fit?</Text>
        <Group>
          <KeepDrawerButton />
          <ManageDrawerButton />
        </Group>
      </Page>
    ),
  },
}

export const SidePanelSimple: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: <SidePanelSimplePage />,
  },
}

export const With3Cards: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <GridExample3Items />
      </Page>
    ),
  },
}

export const With6Cards: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <GridExample6Items />
      </Page>
    ),
  },
}

export const With3CardsGrid: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <SimpleGridExample3Items />
      </Page>
    ),
  },
}

export const With6CardsGrid: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <SimpleGridExample6Items />
      </Page>
    ),
  },
}

export const With9CardsGrid: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <SimpleGridExample9Items />,
      </Page>
    ),
  },
}

export const WithUserCardsGrid: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <UserCardGrid />
      </Page>
    ),
  },
}

export const WithFormElements: Story = {
  args: {
    sidebar: "MockSidebar",
    footer: "None",
    header: "MockHeaderActionIcons",
    children: (
      <Page header={{ ...MockPageHeaderProps }}>
        <FormExample />
        <CheckboxCardGroup>
          <CheckboxCard label="Lasernet Checkbox Card 1" description="Lasernet Checkbox Card description example text" />
          <CheckboxCard
            label="Lasernet Checkbox Card 2"
            description="Lasernet Checkbox Card description example text but this one is a lot longer so it wraps onto two lines"
          />
          <CheckboxCard label="Lasernet Checkbox Card 3" description="Lasernet Checkbox Card description example text" />
          <CheckboxCard label="Lasernet Checkbox Card 4" description="Lasernet Checkbox Card description example text" />
        </CheckboxCardGroup>
      </Page>
    ),
  },
}

/** Page owns scrolling; the tab list stays in the content tree below the header. */
export const WithStickyTabs: Story = {
  parameters: { layout: "fullscreen" },
  args: {
    header: "MockHeaderActionIcons",
    sidebar: "MockSidebar",
    footer: "MockFooter",
    children: (
      <Page
        header={{
          title: "All documents",
          highlight: "documents",
          autoFocusTitle: false,
          description: "Update and maintain the search configuration.",
          rightSection: [<Button variant="outline">Cancel</Button>, <Button leftIcon={"floppy-disks"}>Save changes</Button>],
        }}>
        <Tabs defaultValue="basic">
          <Tabs.List data-sticky aria-label="Search configuration">
            <Tabs.Tab value="basic">Basic details</Tabs.Tab>
            <Tabs.Tab value="settings">Settings</Tabs.Tab>
            <Tabs.Tab value="query">Query</Tabs.Tab>
            <Tabs.Tab value="results">Results</Tabs.Tab>
            <Tabs.Tab value="access">Access</Tabs.Tab>
          </Tabs.List>
          {["basic", "settings", "query", "results", "access"].map((tab) => (
            <Tabs.Panel key={tab} value={tab}>
              <Stack>
                <TextInput label={`${tab} label`} defaultValue="All documents" />
                {Array.from({ length: 20 }, (_, index) => (
                  <Box key={index} mih={90}>
                    <Text fw={600}>
                      {tab} section {index + 1}
                    </Text>
                    <Text>Configuration options and help for this section.</Text>
                  </Box>
                ))}
                <Text>End of {tab} configuration</Text>
              </Stack>
            </Tabs.Panel>
          ))}
        </Tabs>
      </Page>
    ),
  },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole("heading", { name: /All\s*documents/ }).closest("[data-page-header]")
    const scrollArea = header?.parentElement
    if (!(header instanceof HTMLElement) || !scrollArea) throw new Error("Missing Page scroll area")
    const tabList = canvas.getByRole("tablist", { name: "Search configuration" })
    const basic = canvas.getByRole("tab", { name: "Basic details" })
    const settings = canvas.getByRole("tab", { name: "Settings" })
    const field = canvas.getByRole("textbox", { name: "basic label" })
    const save = canvas.getByRole("button", { name: "Save changes" })
    const description = canvas.getByText("Update and maintain the search configuration.")
    const appBar = canvas.getByRole("banner")
    const normalHeight = header.getBoundingClientRect().height
    const normalTabHeight = tabList.getBoundingClientRect().height
    const normalTabFontSize = parseFloat(getComputedStyle(basic).fontSize)
    const mobile = header.hasAttribute("data-mobile")
    const checkPinned = () => {
      expect(tabList).toHaveAttribute("data-page-tabs-stuck")
      expect(getComputedStyle(tabList).boxShadow).not.toBe("none")
      expect(getComputedStyle(header).boxShadow).toBe("none")
      expect(header.getBoundingClientRect().top).toBeCloseTo(appBar.getBoundingClientRect().bottom, 0)
      expect(tabList.getBoundingClientRect().top).toBeCloseTo(header.getBoundingClientRect().bottom, 0)
      if (mobile) {
        expect(tabList.getBoundingClientRect().height).toBeCloseTo(normalTabHeight, 0)
        expect(parseFloat(getComputedStyle(basic).fontSize)).toBe(normalTabFontSize)
      } else {
        expect(tabList.getBoundingClientRect().height).toBeLessThan(normalTabHeight)
        expect(parseFloat(getComputedStyle(basic).fontSize)).toBeLessThan(normalTabFontSize)
      }
      expect(window.scrollY).toBe(0)
    }

    expect(tabList.getBoundingClientRect().top).toBeGreaterThan(header.getBoundingClientRect().bottom)
    expect(getComputedStyle(header).boxShadow).toBe("none")
    expect(getComputedStyle(tabList).boxShadow).toBe("none")
    await userEvent.type(field, " updated")
    scrollArea.scrollTop = 350
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await waitFor(() => expect(header).toHaveAttribute("data-compact"))
    // Allow the transition to finish even when the story opens in a background tab.
    await Promise.all(header.getAnimations({ subtree: true }).map((animation) => animation.finished))
    await waitFor(() => {
      expect(header.getBoundingClientRect().height).toBeLessThan(normalHeight)
      expect(description.getBoundingClientRect().bottom).toBeLessThan(header.getBoundingClientRect().top)
      checkPinned()
    })
    await userEvent.click(settings)
    expect(settings).toHaveAttribute("aria-selected", "true")
    expect(canvas.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", settings.id)
    await waitFor(checkPinned)
    await userEvent.click(basic)
    expect(field).toHaveValue("All documents updated")

    scrollArea.scrollTop = scrollArea.scrollHeight
    // Let the bottom scroll event arrive before issuing the upward gesture.
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await waitFor(checkPinned)
    if (mobile) {
      await waitFor(() => expect(save).not.toBeVisible())
      scrollArea.scrollTop -= 10
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      await waitFor(() => expect(save).toBeVisible())
      expect(tabList.scrollWidth).toBeGreaterThan(tabList.clientWidth)
      expect(getComputedStyle(tabList, "::before").display).toBe("none")
      expect(basic.getBoundingClientRect().top).toBeGreaterThan(header.getBoundingClientRect().bottom)
    } else {
      expect(save).toBeVisible()
    }
    await waitFor(checkPinned)
    scrollArea.scrollTop = 0
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await Promise.all(header.getAnimations({ subtree: true }).map((animation) => animation.finished))
    await waitFor(() => {
      expect(header).not.toHaveAttribute("data-compact")
      expect(tabList).not.toHaveAttribute("data-page-tabs-stuck")
      expect(getComputedStyle(header).boxShadow).toBe("none")
      expect(getComputedStyle(tabList).boxShadow).toBe("none")
      expect(header.getBoundingClientRect().height).toBeCloseTo(normalHeight, 0)
      expect(parseFloat(getComputedStyle(basic).fontSize)).toBeCloseTo(normalTabFontSize, 1)
      expect(tabList.getBoundingClientRect().height).toBeCloseTo(normalTabHeight, 0)
      expect(tabList.getBoundingClientRect().top).toBeGreaterThan(header.getBoundingClientRect().bottom)
      expect(save).toBeVisible()
    })
  },
}

export const WithStickyTabsMobile: Story = {
  ...WithStickyTabs,
  globals: { viewport: { value: "iphonex", isRotated: false } },
  play: async (context) => {
    await waitFor(() => expect(context.canvasElement.querySelector("[data-page-header]")).toHaveAttribute("data-mobile"))
    await WithStickyTabs.play?.(context)
  },
}

/** The header keeps its shadow until tabs farther down the page reach it. */
export const WithDelayedStickyTabs: Story = {
  ...WithStickyTabs,
  args: {
    ...WithStickyTabs.args,
    children: (
      <Page header={{ title: "Search settings", highlight: "settings", autoFocusTitle: false }}>
        <Box h={300}>
          <Text>Supplemental content before the tabs</Text>
        </Box>
        <Tabs defaultValue="details">
          <Tabs.List data-sticky aria-label="Delayed navigation">
            <Tabs.Tab value="details">Details</Tabs.Tab>
            <Tabs.Tab value="access">Access</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="details">
            <Box h={1200}>Search details</Box>
          </Tabs.Panel>
          <Tabs.Panel value="access">
            <Box h={1200}>Access settings</Box>
          </Tabs.Panel>
        </Tabs>
        <Box h={800}>Content after the tabs</Box>
      </Page>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole("heading", { name: /Search\s*settings/ }).closest("[data-page-header]")
    const scrollArea = header?.parentElement
    if (!(header instanceof HTMLElement) || !scrollArea) throw new Error("Missing Page scroll area")
    const tabs = canvas.getByRole("tablist", { name: "Delayed navigation" })
    scrollArea.scrollTop = 100
    await waitFor(() => {
      expect(header).toHaveAttribute("data-compact")
      expect(getComputedStyle(header).boxShadow).not.toBe("none")
      expect(getComputedStyle(tabs).boxShadow).toBe("none")
    })
    scrollArea.scrollTop = 500
    await waitFor(() => {
      expect(tabs).toHaveAttribute("data-page-tabs-stuck")
      expect(getComputedStyle(header).boxShadow).toBe("none")
      expect(getComputedStyle(tabs).boxShadow).not.toBe("none")
    })
    // Once the entire tab container has scrolled away, the header owns the shadow again.
    scrollArea.scrollTop = 1700
    await waitFor(() => {
      expect(tabs.getBoundingClientRect().bottom).toBeLessThanOrEqual(header.getBoundingClientRect().bottom)
      expect(tabs).not.toHaveAttribute("data-page-tabs-stuck")
      expect(getComputedStyle(header).boxShadow).not.toBe("none")
    })
    scrollArea.scrollTop = 0
    await waitFor(() => {
      expect(header).not.toHaveAttribute("data-compact")
      expect(getComputedStyle(header).boxShadow).toBe("none")
      expect(getComputedStyle(tabs).boxShadow).toBe("none")
    })
  },
}
