import { MantineProvider } from "@mantine/core"
import { fireEvent, render, screen } from "@testing-library/react"
import { Header } from "components/Header/Header"
import { AnchorHTMLAttributes } from "react"

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
}

const Link = ({ children, ...props }: LinkProps) => <a {...props}>{children}</a>

describe("Header", () => {
  it("replaces the default branding with the light-mode customer logo", () => {
    render(
      <MantineProvider forceColorScheme="light">
        <Header<LinkProps>
          LinkComponent={Link}
          linkPropName="href"
          logoLinkPath="/"
          customConfig={{
            logoLightModeSrc: "/customer-logo-light.svg",
            logoDarkModeSrc: "/customer-logo-dark.svg",
            logoAlt: "Customer logo",
          }}
        />
      </MantineProvider>,
    )

    expect(screen.getByRole("img", { name: "Customer logo" })).toHaveAttribute("src", "/customer-logo-light.svg")
    expect(screen.queryByRole("img", { name: "Lasernet logo" })).not.toBeInTheDocument()
  })

  it("uses the dark-mode customer logo in dark mode", () => {
    render(
      <MantineProvider forceColorScheme="dark">
        <Header<LinkProps>
          LinkComponent={Link}
          linkPropName="href"
          logoLinkPath="/"
          customConfig={{
            logoLightModeSrc: "/customer-logo-light.svg",
            logoDarkModeSrc: "/customer-logo-dark.svg",
            logoAlt: "Customer logo",
          }}
        />
      </MantineProvider>,
    )

    expect(screen.getByRole("img", { name: "Customer logo" })).toHaveAttribute("src", "/customer-logo-dark.svg")
    expect(screen.queryByRole("img", { name: "Lasernet logo" })).not.toBeInTheDocument()
  })

  it("renders the Lasernet logo with the product title when custom branding is not supplied", () => {
    render(
      <MantineProvider forceColorScheme="light">
        <Header<LinkProps> LinkComponent={Link} linkPropName="href" logoLinkPath="/" title="Keep" />
      </MantineProvider>,
    )

    expect(screen.getByRole("img", { name: "Lasernet logo" })).toBeInTheDocument()
    expect(screen.getByText("Keep")).toBeInTheDocument()
  })

  it("restores the default branding if the customer logo cannot be loaded", () => {
    render(
      <MantineProvider forceColorScheme="light">
        <Header<LinkProps>
          LinkComponent={Link}
          linkPropName="href"
          logoLinkPath="/"
          customConfig={{
            logoLightModeSrc: "/missing-customer-logo.svg",
            logoDarkModeSrc: "/missing-customer-logo.svg",
            logoAlt: "Customer logo",
          }}
        />
      </MantineProvider>,
    )

    // Simulate an error loading the customer logo
    fireEvent.error(screen.getByRole("img", { name: "Customer logo" }))

    expect(screen.getByRole("img", { name: "Lasernet logo" })).toBeInTheDocument()
  })
})
