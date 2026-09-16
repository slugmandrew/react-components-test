import DOMPurify from "dompurify"
import { FC, useEffect, useRef, useState } from "react"
import { MessageBox } from "../MessageBox/MessageBox"
import classes from "./DocumentViewer.module.css"

type MarkupViewerProps = {
  blob: Blob
  contentType: string
}

function readBlobAsText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read document"))
    reader.onload = () => resolve(String(reader.result ?? ""))
    reader.readAsText(blob)
  })
}

function useBlobText(blob: Blob): { readError: boolean; text: string | undefined } {
  const [text, setText] = useState<string>()
  const [readError, setReadError] = useState(false)

  useEffect(() => {
    let active = true
    setText(undefined)
    setReadError(false)
    void readBlobAsText(blob).then(
      (value) => active && setText(value),
      () => active && setReadError(true),
    )
    return () => {
      active = false
    }
  }, [blob])

  return { readError, text }
}

function escapeText(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
}

function escapeAttribute(value: string): string {
  return escapeText(value).replaceAll('"', "&quot;")
}

function formatElement(element: Element, depth: number): string {
  const indentation = "  ".repeat(depth)
  const attributes = Array.from(element.attributes, ({ name, value }) => ` ${name}="${escapeAttribute(value)}"`).join("")
  const children = Array.from(element.childNodes)
  if (children.length === 0) return `${indentation}<${element.tagName}${attributes}/>`

  const hasElementChild = children.some((child) => child.nodeType === Node.ELEMENT_NODE)
  if (!hasElementChild) {
    const content = children
      .map((child) => (child.nodeType === Node.TEXT_NODE ? escapeText(child.textContent ?? "") : new XMLSerializer().serializeToString(child)))
      .join("")
    return `${indentation}<${element.tagName}${attributes}>${content}</${element.tagName}>`
  }

  const formattedChildren = children
    .map((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) return formatElement(child as Element, depth + 1)
      const content = child.textContent?.trim()
      if (!content) return ""
      const formatted = child.nodeType === Node.TEXT_NODE ? escapeText(content) : new XMLSerializer().serializeToString(child)
      return `${"  ".repeat(depth + 1)}${formatted}`
    })
    .filter(Boolean)

  return [`${indentation}<${element.tagName}${attributes}>`, ...formattedChildren, `${indentation}</${element.tagName}>`].join("\n")
}

function formatXml(source: string): string {
  const parsed = new DOMParser().parseFromString(source, "application/xml")
  if (parsed.querySelector("parsererror") || !parsed.documentElement) return source
  const declaration = source.match(/^\s*(<\?xml[^?]*\?>)/)?.[1]
  return [declaration, formatElement(parsed.documentElement, 0)].filter(Boolean).join("\n")
}

export const MarkupViewer: FC<MarkupViewerProps> = ({ blob, contentType }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const { readError, text } = useBlobText(blob)

  useEffect(() => {
    const iframeDocument = iframeRef.current?.contentDocument
    if (!iframeDocument) return

    iframeDocument.open(contentType, "replace")
    iframeDocument.write(
      DOMPurify.sanitize(text ?? "", {
        FORBID_ATTR: ["href", "xlink:href", "type"],
        FORBID_TAGS: ["button", "input", "script"],
        SANITIZE_NAMED_PROPS: true,
        WHOLE_DOCUMENT: true,
      }),
    )
    iframeDocument.close()
  }, [contentType, text])

  if (readError) return <MessageBox title="Unable to preview document">The document could not be read.</MessageBox>

  return <iframe className={classes.markupFrame} ref={iframeRef} sandbox="allow-same-origin" title="Document preview" />
}

export const XmlViewer: FC<{ blob: Blob }> = ({ blob }) => {
  const { readError, text: xml } = useBlobText(blob)

  if (readError) return <MessageBox title="Unable to preview document">The document could not be read.</MessageBox>
  if (xml === undefined) return null
  if (!xml.trim()) return <MessageBox title="Empty XML document">The XML document is empty.</MessageBox>

  return (
    <pre aria-label="XML document preview" className={classes.xmlPreview}>
      {formatXml(xml)}
    </pre>
  )
}
