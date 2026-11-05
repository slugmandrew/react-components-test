import { fireEvent, screen } from "@testing-library/react"
import { DocumentPagination } from "components/DocumentPagination/DocumentPagination"
import { renderWithMantine } from "./renderWithMantine"

describe("DocumentPagination", () => {
  it.each([
    [0, true, false],
    [1, false, false],
    [2, false, true],
  ])("shows document %s and respects each navigation boundary", (currentDocumentIndex, prevDisabled, nextDisabled) => {
    const prevFunc = vi.fn()
    const nextFunc = vi.fn()
    renderWithMantine(
      <DocumentPagination
        documentsIds={["a", "b", "c"]}
        currentDocumentIndex={currentDocumentIndex}
        prevFunc={prevFunc}
        nextFunc={nextFunc}
        prevDisabled={prevDisabled}
        nextDisabled={nextDisabled}
      />,
    )
    expect(screen.getByText(`Document ${currentDocumentIndex + 1} of 3`)).toBeInTheDocument()
    const previous = screen.getByRole("button", { name: "Previous document" })
    const next = screen.getByRole("button", { name: "Next document" })
    expect(previous).toHaveProperty("disabled", prevDisabled)
    expect(next).toHaveProperty("disabled", nextDisabled)
    fireEvent.click(previous)
    fireEvent.click(next)
    expect(prevFunc).toHaveBeenCalledTimes(prevDisabled ? 0 : 1)
    expect(nextFunc).toHaveBeenCalledTimes(nextDisabled ? 0 : 1)
  })
})
