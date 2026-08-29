import { MantineProvider } from "@mantine/core"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { PropsWithChildren, useLayoutEffect } from "react"
import { useConfirmModal, useInfoModal } from "../../src/lib/hooks/useModal"

const mantineWrapper = ({ children }: PropsWithChildren) => <MantineProvider>{children}</MantineProvider>

type ConfirmModalApi = ReturnType<typeof useConfirmModal>

const ConfirmModalHarness = ({ reportApi }: { reportApi: (api: ConfirmModalApi) => void }) => {
  const api = useConfirmModal()
  useLayoutEffect(() => reportApi(api), [api, reportApi])
  return api.confirmModal
}

type InfoModalApi = ReturnType<typeof useInfoModal>

const InfoModalHarness = ({ reportApi }: { reportApi: (api: InfoModalApi) => void }) => {
  const api = useInfoModal()
  useLayoutEffect(() => reportApi(api), [api, reportApi])
  return api.infoModal
}

describe("useConfirmModal", () => {
  it("shows a confirmation request, executes it, and closes", () => {
    let api: ConfirmModalApi | undefined
    const action = vi.fn()
    render(
      <ConfirmModalHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    act(() => api?.confirm("Delete the document?", action))

    expect(screen.getByRole("heading", { name: "Are you sure?" })).toBeInTheDocument()
    expect(screen.getByText("Delete the document?")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }))

    expect(action).toHaveBeenCalledOnce()
    expect(screen.queryByText("Delete the document?")).not.toBeInTheDocument()
  })

  it("executes a custom cancel action and closes", () => {
    let api: ConfirmModalApi | undefined
    const action = vi.fn()
    const cancel = vi.fn()
    render(
      <ConfirmModalHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )

    act(() => api?.confirm("Discard changes?", action, cancel))
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))

    expect(cancel).toHaveBeenCalledOnce()
    expect(action).not.toHaveBeenCalled()
    expect(screen.queryByText("Discard changes?")).not.toBeInTheDocument()
  })

  it("closes on cancel when no custom cancel action is supplied", () => {
    let api: ConfirmModalApi | undefined
    const action = vi.fn()
    render(
      <ConfirmModalHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )

    act(() => api?.confirm("Leave this page?", action))
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))

    expect(action).not.toHaveBeenCalled()
    expect(screen.queryByText("Leave this page?")).not.toBeInTheDocument()
  })

  it("uses the latest content and callbacks when a request is replaced", () => {
    let api: ConfirmModalApi | undefined
    const firstAction = vi.fn()
    const latestAction = vi.fn()
    render(
      <ConfirmModalHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )

    act(() => api?.confirm("First request", firstAction))
    act(() => api?.confirm("Latest request", latestAction))

    expect(screen.queryByText("First request")).not.toBeInTheDocument()
    expect(screen.getByText("Latest request")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }))

    expect(firstAction).not.toHaveBeenCalled()
    expect(latestAction).toHaveBeenCalledOnce()
  })

  it("uses the latest cancel callback when a request is replaced", () => {
    let api: ConfirmModalApi | undefined
    const firstCancel = vi.fn()
    const latestCancel = vi.fn()
    render(
      <ConfirmModalHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )

    act(() => api?.confirm("First request", vi.fn(), firstCancel))
    act(() => api?.confirm("Latest request", vi.fn(), latestCancel))
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))

    expect(firstCancel).not.toHaveBeenCalled()
    expect(latestCancel).toHaveBeenCalledOnce()
  })
})

describe("useInfoModal", () => {
  it("shows the requested information and closes it", () => {
    let api: InfoModalApi | undefined
    render(
      <InfoModalHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()

    act(() => api?.show("Export complete", "Your document is ready"))

    expect(screen.getByRole("heading", { name: "Export complete" })).toBeInTheDocument()
    expect(screen.getByText("Your document is ready")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Close" }))

    expect(screen.queryByText("Your document is ready")).not.toBeInTheDocument()
  })

  it("uses the latest title and message when information is replaced", () => {
    let api: InfoModalApi | undefined
    render(
      <InfoModalHarness
        reportApi={(current) => {
          api = current
        }}
      />,
      { wrapper: mantineWrapper },
    )

    act(() => api?.show("First title", "First message"))
    act(() => api?.show("Latest title", "Latest message"))

    expect(screen.queryByText("First message")).not.toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Latest title" })).toBeInTheDocument()
    expect(screen.getByText("Latest message")).toBeInTheDocument()
  })
})
