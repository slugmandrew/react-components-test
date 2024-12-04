/**
 * helper for reading a file as text
 * @param file - file to be read
 * @returns {Promise<string>}
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      typeof reader.result === "string" ? resolve(reader.result) : reject()
    }

    reader.onerror = reject
    reader.readAsText(file)
  })
}
