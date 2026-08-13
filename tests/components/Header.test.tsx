import { MantineProvider } from "@mantine/core"
import { fireEvent, render, screen } from "@testing-library/react"
import { Header } from "../../src/lib/components/Header/Header"

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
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
          logoLightModeSrc="/customer-logo-light.svg"
          title="Keep"
          logoAlt="Customer logo"
        />
      </MantineProvider>,
    )

    expect(screen.getByRole("img", { name: "Customer logo" })).toHaveAttribute("src", "/customer-logo-light.svg")
    expect(screen.queryByRole("img", { name: "Formpipe crest logo" })).not.toBeInTheDocument()
    expect(screen.queryByText("Keep")).not.toBeInTheDocument()
  })

  it("uses the dark-mode customer logo in dark mode", () => {
    render(
      <MantineProvider forceColorScheme="dark">
        <Header<LinkProps>
          LinkComponent={Link}
          linkPropName="href"
          logoLinkPath="/"
          logoLightModeSrc="/customer-logo-light.svg"
          logoDarkModeSrc="/customer-logo-dark.svg"
          title="Keep"
          logoAlt="Customer logo"
        />
      </MantineProvider>,
    )

    expect(screen.getByRole("img", { name: "Customer logo" })).toHaveAttribute("src", "/customer-logo-dark.svg")
    expect(screen.queryByRole("img", { name: "Formpipe crest logo" })).not.toBeInTheDocument()
    expect(screen.queryByText("Keep")).not.toBeInTheDocument()
  })

  it("restores the default branding if the customer logo cannot be loaded", () => {
    render(
      <MantineProvider forceColorScheme="light">
        <Header<LinkProps>
          LinkComponent={Link}
          linkPropName="href"
          logoLinkPath="/"
          logoLightModeSrc="/missing-customer-logo.svg"
          title="Keep"
          logoAlt="Customer logo"
        />
      </MantineProvider>,
    )

    fireEvent.error(screen.getByRole("img", { name: "Customer logo" }))

    expect(screen.getByRole("img", { name: "Formpipe crest logo" })).toBeInTheDocument()
    expect(screen.getByText("Keep")).toBeInTheDocument()
  })
})
