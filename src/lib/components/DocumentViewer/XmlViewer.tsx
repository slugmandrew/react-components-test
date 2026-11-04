import { FC } from "react"
import { MessageBox } from "components/MessageBox/MessageBox"
import classes from "components/DocumentViewer/DocumentViewer.module.css"
import { formatXml, useBlobText } from "components/DocumentViewer/markup"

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
