import { render, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { MarkupViewer } from "./DocumentViewer"

/**
 * Document Viewer unit tests
 */
describe("Document Viewer", () => {
  /**
   * Markup Viewer tests
   *
   * Designed to test against DOM-based XSS attacks to prevent
   * malicious markup from being rendered in the browser.
   * These tests are by no means an exhaustive list of all
   * possible attacks, but should give us a good degree of
   * confidence that most attacks/attack vectors are covered
   *
   * Tests are based on the following resources:
   * OWASP - https://github.com/OWASP/CheatSheetSeries
   * OWASP XSS Filters Evasion - https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/XSS_Filter_Evasion_Cheat_Sheet.md
   */
  describe("Markup Viewer", () => {
    it("should not render script tags", async () => {
      /** Arrange - initialise test input containing script, output should not contain script */
      const inputMarkup = "<script src=https://cdn.jsdelivr.net/gh/Moksh45/host-xss.rocks/index.js></script><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - rendered markup should not include script tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render malformed anchor tags", async () => {
      /** Arrange - initialise test input and expected output */
      const inputMarkup = "\\<a onmouseover=\"alert(document.cookie)\"\\>xxs link\\</a\\><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    \\\n" +
        "    <a>\n" +
        "      xxs link\\\n" +
        "      <div\n" +
        '        data-testid="test-content"\n' +
        "      >\n" +
        "        Mock Content\n" +
        "      </div>\n" +
        "    </a>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - rendered markup should not include malformed anchor tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render malformed image tags", async () => {
      /** Arrange - initialise test input containing malformed image tag */
      const inputMarkup = '<img """><script>alert("XSS")</script><div data-testid=\'test-content\'>Mock Content</div>"\\>'
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <img />\n" +
        '    alert("XSS")\n' +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        '    "\\&gt;\n' +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed image tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render javascript function in image src", async () => {
      /** Arrange - initialise test input containing malformed image tag */
      const inputMarkup = "<img src=javascript:alert(String.fromCharCode(88,83,83))><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <img />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed image tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render malformed image tags with default src bypass", async () => {
      /** Arrange - initialise test input containing malformed image tag */
      const inputMarkup = "<img src=# onmouseover=\"alert('xxs')\"><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <img\n" +
        '      src="#"\n' +
        "    />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed image tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render malformed image tags with on event listener alert", async () => {
      /** Arrange - initialise test input containing malformed image tag */
      const inputMarkup = "<img src=/ onerror=\"alert(String.fromCharCode(88,83,83))\"></img><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <img\n" +
        '      src="/"\n' +
        "    />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed image tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render decimal HTML character references without trailing semicolons", async () => {
      /** Arrange - initialise test input containing script, output should not contain script */
      const inputMarkup =
        "<img src=&#0000106&#0000097&#0000118&#0000097&#0000115&#0000099&#0000114&#0000105&#0000112&#0000116&#0000058&#0000097&#0000108&#0000101&#0000114&#0000116&#0000040&#0000039&#0000088&#0000083&#0000083&#0000039&#0000041><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <img />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - rendered markup should not include script tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render hexadecimal HTML character references without trailing semicolons", async () => {
      /** Arrange - initialise test input containing script, output should not contain script */
      const inputMarkup =
        "<img src=&#x6A&#x61&#x76&#x61&#x73&#x63&#x72&#x69&#x70&#x74&#x3A&#x61&#x6C&#x65&#x72&#x74&#x28&#x27&#x58&#x53&#x53&#x27&#x29><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <img />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - rendered markup should not include script tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render embedded encoded tab based attack", async () => {
      /** Arrange - initialise test input and expected output */
      const inputMarkup = "<img src=\"jav&#x09;ascript:alert('XSS');\"><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <img />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - rendered markup should not include script tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render extraneous open brackets", async () => {
      /** Arrange - initialise test input and expected output */
      const inputMarkup = "<<script>alert(\"XSS\");//\\<</script><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        '    &lt;alert("XSS");//\\&lt;\n' +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - rendered markup should not include script tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render any attempt at 'end title' based attack", async () => {
      /** Arrange - initialise test input containing malformed image tag */
      const inputMarkup = "</title><script>alert('XSS');</script><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    alert('XSS');\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed image tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render svg with on event listener alert", async () => {
      /** Arrange - initialise svg event attack */
      const inputMarkup = "<svg/onload=alert('XSS')><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <svg />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed svg tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render attempt at stylesheet based attack", async () => {
      /** Arrange - initialise stylesheet attack */
      const inputMarkup = "<link rel=\"stylesheet\" href=\"javascript:alert('XSS');\"><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed link tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render attempt at remote stylesheet based attack", async () => {
      /** Arrange - initialise remote stylesheet attack */
      const inputMarkup = '<link rel="stylesheet" href="http://xss.rocks/xss.css"><div data-testid=\'test-content\'>Mock Content</div>'
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed link tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render attempt at meta data based attack", async () => {
      /** Arrange - initialise meta attack */
      const inputMarkup =
        '<meta http-equiv="refresh" content="0;url=data:text/html base64,PHNjcmlwdD5hbGVydCgnWFNTJyk8L3NjcmlwdD4K"><div data-testid=\'test-content\'>Mock Content</div>'
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed meta tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render iframe tag with src that includes javascript function", async () => {
      /** Arrange - initialise malformed iframe */
      const inputMarkup = "<iframe src=\"javascript:alert('XSS');\"></iframe><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed iframe tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render function in iframe src", async () => {
      /** Arrange - initialise malformed iframe */
      const inputMarkup = "<iframe SRC=\"javascript:alert('XSS');\"></iframe><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed iframe tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render function in table attribute", async () => {
      /** Arrange - initialise malformed table attack */
      const inputMarkup = "<table background=\"javascript:alert('XSS')\"><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "    <table />\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed table tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render meta tag with cookie manipulation", async () => {
      /** Arrange - initialise meta tag cookie manipulation attack */
      const inputMarkup = "<meta http-equiv=\"Set-Cookie\" content=\"USERID=<SCRIPT>alert('XSS')</SCRIPT>\"><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed meta tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render anchor tag with IP instead of hostname", async () => {
      /** Arrange - initialise malformed anchor tag attack */
      const inputMarkup = "<a href=\"http://66.102.7.147/\">XSS</a><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <a>\n" +
        "      XSS\n" +
        "    </a>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed anchor tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render anchor with javascript link location", async () => {
      /** Arrange - initialise malformed anchor tag attack */
      const inputMarkup = "<a href=\"javascript:document.location='http://www.google.com/'\">XSS</a><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <a>\n" +
        "      XSS\n" +
        "    </a>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed anchor tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render anchor with content replacement as attack vector", async () => {
      /** Arrange - initialise malformed anchor tag attack */
      const inputMarkup = "<a href=\"http://www.google.com/ogle.com/\">XSS</a><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <a>\n" +
        "      XSS\n" +
        "    </a>\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed anchor tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })

    it("should not render input tag with function in src attribute", async () => {
      /** Arrange - initialise malformed anchor tag attack */
      const inputMarkup = "<input type=\"IMAGE\" src=\"javascript:alert('XSS');\"><div data-testid='test-content'>Mock Content</div>"
      const data = new Blob([inputMarkup], { type: "text/html" })
      const expectedOutput =
        "<html>\n" +
        "  <head />\n" +
        "  <body>\n" +
        "    <input />\n" +
        "    <div\n" +
        '      data-testid="test-content"\n' +
        "    >\n" +
        "      Mock Content\n" +
        "    </div>\n" +
        "  </body>\n" +
        "</html>"

      /** Act - attempt render of malicious markup */
      const view = render(<MarkupViewer blob={data} contentType={data.type} previewWidth={600} />)

      /** Assert - render should include valid markup, but not malformed anchor tag */
      await testIframeContent(view.container.querySelector("iframe"), expectedOutput)
    })
  })
})

/**
 * Helper for testing the rendered content of the passed iframe
 *
 * Waits for iframe content to be loaded, then performs inline snapshot test comparing the rendered iframe
 * content with expected sanitized content
 *
 * @param iframe - iframe to test
 * @param expectedContent - expected sanitized iframe content
 */
const testIframeContent = async (iframe: HTMLIFrameElement | null, expectedContent: string) => {
  const iframeContent = iframe?.contentDocument || iframe?.contentWindow?.document

  /** Ensure there is an iframe to test */
  await waitFor(() => {
    expect(iframe).toBeTruthy()
  })

  /** Wait for some expected content to be written to our iframe */
  await waitFor(() => {
    /** Proves iframe isn't empty */
    expect(iframeContent?.documentElement.querySelector("div")).toBeTruthy()
  })

  /** Once we know iframe is present, and we have some content, process snapshot test */
  performSnapshotTest(iframe, expectedContent)
}

/**
 * Helper for processing snapshot test
 *
 * @param iframe - iframe to test
 * @param expectedContent - expected sanitized iframe content
 */
const performSnapshotTest = (iframe: HTMLIFrameElement | null, expectedContent: string) => {
  const iframeContent = iframe?.contentDocument || iframe?.contentWindow?.document

  /** Double check iframe is loaded */
  if (iframeContent?.readyState === "complete") {
    /** iframe is loaded, process snapshot test */
    expect(iframeContent.documentElement).toMatchInlineSnapshot(expectedContent)
  } else {
    /** Shouldn't get here, but call again after 100ms if the iframe is still not signalling loaded */
    setTimeout(() => performSnapshotTest(iframe, expectedContent), 100)
  }
}
