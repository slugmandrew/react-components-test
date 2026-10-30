import { screen } from "@testing-library/react"
import { MantineProvider } from "@mantine/core"
import { ErrorReference, serialiseErrorReference } from "components/ErrorReference/ErrorReference"
import { renderWithMantine } from "./renderWithMantine"

const reference = { location: "Licence", message: "Échec – 東京", timestamp: "2026-01-01T00:00:00.000Z", status: 500 }
const decode = (value: string) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(value), (c) => c.charCodeAt(0))))

describe("ErrorReference", () => {
  it("encodes Unicode and excludes extra transport data", () => {
    const data = { ...reference, headers: { Authorization: "not-for-export" }, url: "/private", response: { secret: true } }
    expect(decode(serialiseErrorReference(data))).toEqual(reference)
  })

  it("displays a stable readonly reference and updates when details change", () => {
    const { rerender } = renderWithMantine(<ErrorReference reference={reference} />)
    const field = screen.getByRole("textbox", { name: "Error Reference" })
    expect(field).toHaveAttribute("readonly")
    expect(field).toHaveValue(serialiseErrorReference(reference))
    rerender(
      <MantineProvider env="test">
        <ErrorReference reference={{ ...reference, message: "Changed" }} />
      </MantineProvider>,
    )
    expect(field).toHaveValue(serialiseErrorReference({ ...reference, message: "Changed" }))
  })
})
