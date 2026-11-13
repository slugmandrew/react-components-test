import { fireEvent, screen } from "@testing-library/react"
import { AppSwitcher } from "components/AppSwitcher/AppSwitcher"
import { renderWithMantine } from "./renderWithMantine"

describe("AppSwitcher", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("renders available applications as links and exposes unavailable state", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        json: () =>
          Promise.resolve({
            links: [
              { name: "Portal", url: "https://portal.example.test" },
              { name: "Design", url: "https://design.example.test", disabled: true },
            ],
          }),
      }),
    )

    renderWithMantine(<AppSwitcher currentApp="Keep" />)
    fireEvent.click(screen.getByRole("button", { name: "Application Switcher" }))

    const portal = await screen.findByRole("link", { name: "Portal application" })
    expect(portal).toHaveAttribute("href", "https://portal.example.test")
    expect(portal).toHaveAttribute("target", "_blank")

    const design = screen.getByRole("link", { name: "Design application" })
    expect(design).toHaveAttribute("aria-disabled", "true")
    expect(design).not.toHaveAttribute("href")
  })
})
