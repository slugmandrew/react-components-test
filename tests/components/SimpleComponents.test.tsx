import { MantineProvider } from "@mantine/core"
import { fireEvent, render, screen } from "@testing-library/react"
import { ReactNode } from "react"
import { ActionCard } from "components/ActionCard/ActionCard"
import { AppLayout } from "components/AppLayout/AppLayout"
import { BaseActionCard } from "components/BaseActionCard/BaseActionCard"
import { BaseModal } from "components/BaseModal/BaseModal"
import { Button } from "components/Button/Button"
import { CardGrid } from "components/CardGrid/CardGrid"
import { CheckboxCardGroup } from "components/CheckboxCardGroup/CheckboxCardGroup"
import { ConfirmationModal } from "components/ConfirmationModal/ConfirmationModal"
import { FormpipeMantineProvider } from "components/FormpipeMantineProvider/FormpipeMantineProvider"
import { InfoCard } from "components/InfoCard/InfoCard"
import { InfoModal } from "components/InfoModal/InfoModal"
import { ListCard } from "components/ListCard/ListCard"
import { Paper } from "components/Paper/Paper"
import { SectionHeader } from "components/SectionHeader/SectionHeader"
import { SectionHeading } from "components/SectionHeading/SectionHeading"
import { StatCard } from "components/StatCard/StatCard"
import { UserCard } from "components/UserCard/UserCard"
import { WrappedTextInput } from "components/forms/ReactHookForm/WrappedTextInput"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"

const renderWithMantine = (ui: ReactNode) => render(<MantineProvider env="test">{ui}</MantineProvider>)

describe("card compositions", () => {
  it("renders and activates action, information, and statistic cards", () => {
    const onAction = vi.fn()
    const onInfo = vi.fn()
    const onStat = vi.fn()

    renderWithMantine(
      <CardGrid>
        <ActionCard text="Create report" secondaryText="Start from scratch" icon="plus" tooltip="Create" onClick={onAction} />
        <InfoCard text="Healthy" secondaryText="System status" icon="circle-info" color="green" tooltip="All services available" onClick={onInfo} />
        <StatCard text="42" secondaryText="Open jobs" icon="briefcase" onClick={onStat} />
      </CardGrid>,
    )

    fireEvent.click(screen.getByTestId("ActionCard-Create report"))
    fireEvent.click(screen.getByTestId("InfoCard-Healthy"))
    fireEvent.click(screen.getByTestId("StatCard-42"))

    expect(onAction).toHaveBeenCalledOnce()
    expect(onInfo).toHaveBeenCalledOnce()
    expect(onStat).toHaveBeenCalledOnce()
    expect(screen.getByText("Start from scratch")).toBeInTheDocument()
    expect(screen.getByText("System status")).toBeInTheDocument()
  })

  it("renders the optional sections of base and list cards", () => {
    const onClick = vi.fn()
    const { rerender } = renderWithMantine(<BaseActionCard topSection={<strong>Primary</strong>} bottomSection={<span>Secondary</span>} onClick={onClick} />)

    fireEvent.click(screen.getByRole("button", { name: /Primary/ }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("Secondary")).toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <ListCard text="Invoice" secondaryText="Ready" icon="file" tooltip="Invoice details" />
      </MantineProvider>,
    )
    expect(screen.getByText("Invoice")).toBeInTheDocument()
    expect(screen.getByText("Ready")).toBeInTheDocument()
  })

  it("renders compact card variants without optional content", () => {
    renderWithMantine(
      <>
        <ActionCard text="Action only" />
        <InfoCard text="Information only" />
        <StatCard text="Statistic only" />
        <ListCard text="List only" />
        <BaseActionCard topSection="Top only" />
      </>,
    )

    expect(screen.getByText("Action only")).toBeInTheDocument()
    expect(screen.getByText("Information only")).toBeInTheDocument()
    expect(screen.getByText("Statistic only")).toBeInTheDocument()
    expect(screen.getByText("List only")).toBeInTheDocument()
    expect(screen.getByText("Top only")).toBeInTheDocument()
  })

  it("lays out checkbox cards and paper content", () => {
    renderWithMantine(
      <Paper withBorder padding="lg" width="20rem" minWidth="10rem" maxWidth="30rem" height="12rem" minHeight="8rem" maxHeight="14rem">
        <CheckboxCardGroup>
          <span>First option</span>
          <span>Second option</span>
        </CheckboxCardGroup>
      </Paper>,
    )

    expect(screen.getByText("First option")).toBeInTheDocument()
    expect(screen.getByText("Second option")).toBeInTheDocument()
  })
})

describe("modal compositions", () => {
  it("closes the base modal with its default footer", () => {
    const onClose = vi.fn()
    renderWithMantine(
      <BaseModal title="Details" opened onClose={onClose}>
        Modal content
      </BaseModal>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it("renders a custom base-modal footer", () => {
    const save = vi.fn()
    renderWithMantine(
      <BaseModal title="Edit" opened onClose={vi.fn()} size="lg" footer={[<Button onClick={save}>Save</Button>]}>
        Editor
      </BaseModal>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(save).toHaveBeenCalledOnce()
  })

  it("supports confirmation messages, custom text, and disabled actions", () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    const { rerender } = renderWithMantine(
      <ConfirmationModal title="Delete" opened message="This cannot be undone" onConfirm={onConfirm} onCancel={onCancel} confirmTextOverride="Delete now" />,
    )

    fireEvent.click(screen.getByRole("button", { name: "Delete now" }))
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))
    expect(onConfirm).toHaveBeenCalledOnce()
    expect(onCancel).toHaveBeenCalledOnce()

    rerender(
      <MantineProvider env="test">
        <ConfirmationModal title="Disabled" opened onConfirm={onConfirm} onCancel={onCancel} disableConfirm loading confirmTextOverride="">
          Child confirmation
        </ConfirmationModal>
      </MantineProvider>,
    )
    expect(screen.getByText("Child confirmation")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled()
  })

  it("chooses between information-modal message and child content", () => {
    const { rerender } = renderWithMantine(
      <InfoModal title="Notice" opened message="Saved successfully" onClose={vi.fn()}>
        Ignored child
      </InfoModal>,
    )
    expect(screen.getByText("Saved successfully")).toBeInTheDocument()
    expect(screen.queryByText("Ignored child")).not.toBeInTheDocument()

    rerender(
      <MantineProvider env="test">
        <InfoModal title="Notice" opened onClose={vi.fn()}>
          Detailed child
        </InfoModal>
      </MantineProvider>,
    )
    expect(screen.getByText("Detailed child")).toBeInTheDocument()
  })
})

describe("layout and display compositions", () => {
  beforeEach(() => {
    localStorage.clear()
    useGlobalStore.setState(useGlobalStore.getInitialState(), true)
  })

  it("renders an application shell with its optional regions", () => {
    localStorage.setItem("formpipe-sidebar-expanded", "true")
    useGlobalStore.setState({ sidebarExpanded: true })
    renderWithMantine(
      <AppLayout header="Header" sidebar="Navigation" footer="Footer">
        Main content
      </AppLayout>,
    )

    expect(screen.getByText("Header")).toBeInTheDocument()
    expect(screen.getAllByText("Navigation")).toHaveLength(2)
    expect(screen.getByText("Footer")).toBeInTheDocument()
    expect(screen.getByText("Main content")).toBeInTheDocument()
  })

  it("renders an application shell without optional regions", () => {
    renderWithMantine(<AppLayout header="Header only">Main only</AppLayout>)
    expect(screen.getByText("Header only")).toBeInTheDocument()
    expect(screen.getByText("Main only")).toBeInTheDocument()
  })

  it("renders both user group display modes and activates a user", () => {
    const onClick = vi.fn()
    renderWithMantine(
      <>
        <UserCard username="ada" fullName="Ada Lovelace" isAdmin groups={["Authors", "Analysts"]} avatarUrl="avatar.png" onClick={onClick} />
        <UserCard username="grace" groups={["Engineering", "Support", "Admin", "Reviewers"]} />
      </>,
    )

    fireEvent.click(screen.getByTestId("UserCard-ada"))
    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByText("2 more")).toBeInTheDocument()
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument()
  })

  it("renders section headers and headings with every region", () => {
    renderWithMantine(
      <>
        <SectionHeader description="Filters" leftSection={[<span key="left">Status</span>]} rightSection={[<button key="right">Reset</button>]} />
        <SectionHeader leftSection={[<span key="only">Left only</span>]} />
        <SectionHeader />
        <SectionHeading>Recent activity</SectionHeading>
      </>,
    )

    expect(screen.getByText("Filters")).toBeInTheDocument()
    expect(screen.getByText("Status")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument()
    expect(screen.getByText("Recent activity")).toBeInTheDocument()
  })

  it("registers and displays a wrapped form input error", () => {
    const register = vi.fn(() => ({ name: "email", onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() }))
    renderWithMantine(
      <WrappedTextInput
        name="email"
        label="Email"
        register={register as never}
        control={{} as never}
        errors={{ email: { type: "required", message: "Email is required" } }}
        options={{ required: true }}
      />,
    )

    expect(register).toHaveBeenCalledWith("email", { required: true })
    expect(screen.getByText("Email is required")).toBeInTheDocument()
  })

  it("provides the Formpipe theme with default and explicit color schemes", () => {
    const { rerender } = render(
      <FormpipeMantineProvider>
        <span>Default theme</span>
      </FormpipeMantineProvider>,
    )
    expect(screen.getByText("Default theme")).toBeInTheDocument()

    rerender(
      <FormpipeMantineProvider defaultColorScheme="dark">
        <span>Dark theme</span>
      </FormpipeMantineProvider>,
    )
    expect(screen.getByText("Dark theme")).toBeInTheDocument()
  })
})
