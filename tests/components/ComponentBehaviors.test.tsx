import { MantineProvider } from "@mantine/core"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { ReactNode } from "react"
import { ActionIconStack } from "components/ActionIconStack/ActionIconStack"
import { BaseCard } from "components/BaseCard/BaseCard"
import { CheckboxCard } from "components/CheckboxCard/CheckboxCard"
import { ColorSchemeToggle } from "components/ColorSchemeToggle/ColorSchemeToggle"
import { Dropdown } from "components/Dropdown/Dropdown"
import { ExpandablePanel } from "components/ExpandablePanel/ExpandablePanel"
import { HeaderBurgerButton } from "components/Header/HeaderBurgerButton"
import { HeaderMobilePopover } from "components/Header/HeaderMobilePopover"
import { MessageBox } from "components/MessageBox/MessageBox"
import { SidePanel } from "components/SidePanel/SidePanel"
import { useGlobalStore } from "../../src/lib/hooks/useGlobalStore"

const renderWithMantine = (ui: ReactNode, providerProps: { defaultColorScheme?: "light" | "dark" } = {}) =>
  render(
    <MantineProvider env="test" {...providerProps}>
      {ui}
    </MantineProvider>,
  )

describe("MessageBox", () => {
  it("renders default and customised messages", () => {
    const { rerender } = renderWithMantine(<MessageBox>Default guidance</MessageBox>)

    expect(screen.getByRole("alert")).toHaveTextContent("Default guidance")

    rerender(
      <MantineProvider env="test">
        <MessageBox title="Warning" icon="triangle-exclamation" variant="outline">
          Check this value
        </MessageBox>
      </MantineProvider>,
    )

    expect(screen.getByRole("alert")).toHaveTextContent("Warning")
    expect(screen.getByRole("alert")).toHaveTextContent("Check this value")
  })
})

describe("header controls", () => {
  beforeEach(() => useGlobalStore.setState(useGlobalStore.getInitialState(), true))

  it("toggles the shared sidebar state from the burger button", () => {
    renderWithMantine(<HeaderBurgerButton />)
    const button = screen.getByRole("button")

    fireEvent.click(button)
    expect(useGlobalStore.getState().sidebarExpanded).toBe(true)

    fireEvent.click(button)
    expect(useGlobalStore.getState().sidebarExpanded).toBe(false)
  })

  it("opens the mobile overflow content and closes it on outside click", async () => {
    renderWithMantine(<HeaderMobilePopover rightSection={<span>Account actions</span>} />)

    expect(screen.queryByText("Account actions")).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole("button"))
    expect(await screen.findByText("Account actions")).toBeInTheDocument()

    fireEvent.mouseDown(document.body)
    expect(screen.queryByText("Account actions")).not.toBeInTheDocument()
  })
})

describe("ColorSchemeToggle", () => {
  it.each([
    ["light", "dark"],
    ["dark", "light"],
  ] as const)("switches from %s to %s mode", async (initialScheme, expectedScheme) => {
    renderWithMantine(<ColorSchemeToggle />, { defaultColorScheme: initialScheme })

    fireEvent.click(screen.getByRole("button", { name: "Color Scheme Toggle" }))

    await waitFor(() => expect(document.documentElement).toHaveAttribute("data-mantine-color-scheme", expectedScheme))
  })
})

describe("ActionIconStack", () => {
  it("uses form sizing, renders transformed icons, and invokes its action", () => {
    const onClick = vi.fn()
    renderWithMantine(
      <ActionIconStack
        aria-label="Layer actions"
        size="sm"
        matchFormSize
        tooltip="Layers"
        onClick={onClick}
        icons={[{ icon: "check", transform: { size: 8 } }, { icon: "xmark" }]}
      />,
    )

    const button = screen.getByRole("button", { name: "Layer actions" })
    expect(button).toHaveAttribute("data-size", "input-sm")

    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it("uses ordinary sizing and prevents disabled actions", () => {
    const onClick = vi.fn()
    renderWithMantine(<ActionIconStack aria-label="Disabled layers" disabled onClick={onClick} icons={[{ icon: "check" }]} />)

    const button = screen.getByRole("button", { name: "Disabled layers" })
    expect(button).toHaveAttribute("data-size", "lg")
    fireEvent.click(button)

    expect(onClick).not.toHaveBeenCalled()
  })
})

describe("BaseCard", () => {
  const actions = (withIcon = true) => [
    {
      label: "Archive",
      icon: withIcon ? ("file-plus" as const) : undefined,
      onClick: vi.fn(),
    },
  ]

  it("uses button semantics only for an enabled clickable card", () => {
    const onClick = vi.fn()
    const { rerender } = renderWithMantine(<BaseCard onClick={onClick}>Open record</BaseCard>)

    fireEvent.click(screen.getByRole("button", { name: "Open record" }))
    expect(onClick).toHaveBeenCalledOnce()

    rerender(
      <MantineProvider env="test">
        <BaseCard onClick={onClick} disabled>
          Disabled record
        </BaseCard>
      </MantineProvider>,
    )

    expect(screen.queryByRole("button", { name: "Disabled record" })).not.toBeInTheDocument()
    fireEvent.click(screen.getByText("Disabled record"))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it.each([true, false])("runs a secondary action without activating the card (icon: %s)", async (withIcon) => {
    const onClick = vi.fn()
    const secondaryActions = actions(withIcon)
    renderWithMantine(
      <BaseCard onClick={onClick} secondaryActions={secondaryActions}>
        Record
      </BaseCard>,
    )

    const menuButton = screen.getByLabelText("Secondary Actions")
    fireEvent.click(menuButton)
    fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }))

    expect(secondaryActions[0].onClick).toHaveBeenCalledOnce()
    expect(onClick).not.toHaveBeenCalled()
  })

  it("opens its secondary actions from the keyboard", async () => {
    renderWithMantine(<BaseCard secondaryActions={actions()}>Record</BaseCard>)
    const menuButton = screen.getByLabelText("Secondary Actions")

    fireEvent.keyDown(menuButton, { key: "Enter" })

    expect(await screen.findByRole("menuitem", { name: "Archive" })).toBeInTheDocument()
  })
})

describe("Dropdown", () => {
  it("selects an option and clears it when selected again", () => {
    const onChange = vi.fn()
    const data = [
      { value: "active", label: "Active" },
      { value: "paused", label: "Paused" },
    ]
    renderWithMantine(<Dropdown label="Status" data={data} onChange={onChange} />)
    const target = screen.getByRole("button", { name: /Status/ })

    fireEvent.click(target)
    fireEvent.click(screen.getByRole("option", { name: "Active" }))
    expect(onChange).toHaveBeenLastCalledWith(data[0])
    expect(target).toHaveTextContent("Active")

    fireEvent.click(target)
    fireEvent.click(screen.getByRole("option", { name: "Active" }))
    expect(onChange).toHaveBeenLastCalledWith(undefined)
    expect(target).not.toHaveTextContent("Active")
  })
})

describe("CheckboxCard", () => {
  it("toggles from its default state and follows controlled updates", () => {
    const onChange = vi.fn()
    const { rerender } = renderWithMantine(<CheckboxCard label="Feature" description="Enable feature" defaultChecked onChange={onChange} />)

    const card = screen.getByLabelText("Feature-CheckboxCard")
    fireEvent.click(card)
    expect(onChange).toHaveBeenCalledWith(false)

    rerender(
      <MantineProvider env="test">
        <CheckboxCard label="Feature" checked externalChecked externalCheckedIcon="plus" onChange={onChange} />
      </MantineProvider>,
    )

    expect(card).toHaveAttribute("data-checked")
  })
})

describe("ExpandablePanel", () => {
  it("reports checkbox and direct action interactions", () => {
    const onCheckboxChange = vi.fn()
    const action = vi.fn()
    renderWithMantine(
      <ExpandablePanel
        title="Delivery"
        showCheckbox
        isChecked={false}
        onCheckboxChange={onCheckboxChange}
        actions={[{ label: "Refresh", icon: "arrow-rotate-right", callback: action }]}
        showActionTooltips>
        Delivery details
      </ExpandablePanel>,
    )

    fireEvent.click(screen.getByRole("checkbox"))
    fireEvent.click(screen.getByLabelText("Delivery-Refresh-panel-action"))

    expect(onCheckboxChange).toHaveBeenCalledWith(true)
    expect(action).toHaveBeenCalledOnce()
  })

  it("toggles from its grid and runs actions from the compact menu", () => {
    const action = vi.fn()
    renderWithMantine(
      <ExpandablePanel
        title="Processing"
        subtitle="Three queued"
        icon="gear"
        toggleOpenOnGrid
        collapseOnClickAway
        panelCentreContent={<span>Running</span>}
        actions={[{ label: "Retry", icon: "arrow-rotate-right", callback: action }]}>
        Job details
      </ExpandablePanel>,
    )

    fireEvent.click(screen.getByText("Processing"))
    expect(screen.getByLabelText("Processing-panel-content")).toHaveAttribute("aria-hidden", "false")
    fireEvent.click(screen.getByLabelText("Processing-Retry-panel-action"))
    expect(action).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByLabelText("Processing-panel-popover-action"))
    fireEvent.click(screen.getByText("Retry"))
    expect(action).toHaveBeenCalledTimes(2)

    fireEvent.mouseDown(document.body)
  })

  it("follows controlled open state and disables controls", () => {
    const action = vi.fn()
    const onCheckboxChange = vi.fn()
    const { rerender } = renderWithMantine(
      <ExpandablePanel
        title="Locked"
        isOpen
        disabled
        showCheckbox
        isChecked
        onCheckboxChange={onCheckboxChange}
        actions={[{ label: "Run", icon: "play", callback: action }]}>
        Locked details
      </ExpandablePanel>,
    )

    expect(screen.getByLabelText("Locked-panel-content")).toBeVisible()
    fireEvent.click(screen.getByRole("checkbox"))
    fireEvent.click(screen.getByLabelText("Locked-Run-panel-action"))
    fireEvent.click(screen.getByLabelText("Locked-panel-button"))
    expect(action).not.toHaveBeenCalled()
    expect(onCheckboxChange).toHaveBeenCalledWith(false)

    rerender(
      <MantineProvider env="test">
        <ExpandablePanel title="Locked" isOpen={false}>
          Locked details
        </ExpandablePanel>
      </MantineProvider>,
    )
    expect(screen.getByLabelText("Locked-panel-content")).toHaveAttribute("aria-hidden", "true")
  })
})

describe("SidePanel", () => {
  it("collapses and expands in uncontrolled mode", () => {
    const onCollapsedChange = vi.fn()
    renderWithMantine(
      <SidePanel title="Filters" footer={{ content: "Footer", subtle: true }} onCollapsedChange={onCollapsedChange}>
        Filter content
      </SidePanel>,
    )

    fireEvent.click(screen.getByRole("button", { name: "Collapse panel" }))
    expect(screen.getByTestId("side-panel-left")).toHaveAttribute("data-collapsed")
    expect(onCollapsedChange).toHaveBeenCalledWith(true)

    fireEvent.click(screen.getByRole("button", { name: "Expand search query panel" }))
    expect(screen.getByTestId("side-panel-left")).not.toHaveAttribute("data-collapsed")
    expect(onCollapsedChange).toHaveBeenCalledWith(false)
  })

  it("respects controlled state and non-string titles", () => {
    const onCollapsedChange = vi.fn()
    renderWithMantine(
      <SidePanel
        title={<strong>Inspector</strong>}
        collapsedTitle="Inspect"
        side="right"
        width="30rem"
        collapsedWidth="4rem"
        collapsed
        onCollapsedChange={onCollapsedChange}>
        Details
      </SidePanel>,
    )

    const panel = screen.getByTestId("side-panel-right")
    fireEvent.click(screen.getByRole("button", { name: "Expand search query panel" }))

    expect(panel).toHaveAttribute("data-collapsed")
    expect(onCollapsedChange).toHaveBeenCalledWith(false)
    expect(within(panel).getByText("Inspect")).toBeInTheDocument()
  })
})
