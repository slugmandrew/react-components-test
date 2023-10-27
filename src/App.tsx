import { Button } from "../lib/components/Button"
import { ButtonGroup, Group, Title } from "@mantine/core"
import styled from "styled-components"

const Wrapper = styled.div`
  padding: 40px;
`

function App() {
  return (
    <Wrapper>
      <Title order={1}>Formpipe 💜 React</Title>
      <div className="card">
        <p>Simple showcase of components while testing</p>
        <Title order={3}>Buttons (Primary)</Title>
        <Group>
          <Button variant={"default"}>Default</Button>
          <Button variant={"filled"}>Filled</Button>
          <Button variant={"light"}>Light</Button>
          <Button variant={"outline"}>Outline</Button>
          <Button variant={"subtle"}>Subtle</Button>
          <Button variant={"transparent"}>Transparent</Button>
          <Button variant={"white"}>White</Button>
        </Group>
        <Title order={3}>Buttons (Secondary)</Title>
        <Group>
          <Button color={"secondary"} variant={"default"}>
            Default
          </Button>
          <Button color={"secondary"} variant={"filled"}>
            Filled
          </Button>
          <Button color={"secondary"} variant={"light"}>
            Light
          </Button>
          <Button color={"secondary"} variant={"outline"}>
            Outline
          </Button>
          <Button color={"secondary"} variant={"subtle"}>
            Subtle
          </Button>
          <Button color={"secondary"} variant={"transparent"}>
            Transparent
          </Button>
          <Button color={"secondary"} variant={"white"}>
            White
          </Button>
        </Group>
        <Title order={3}>Buttons (Teal)</Title>
        <Group>
          <Button color={"teal"} variant={"default"}>
            Default
          </Button>
          <Button color={"teal"} variant={"filled"}>
            Filled
          </Button>
          <Button color={"teal"} variant={"light"}>
            Light
          </Button>
          <Button color={"teal"} variant={"outline"}>
            Outline
          </Button>
          <Button color={"teal"} variant={"subtle"}>
            Subtle
          </Button>
          <Button color={"teal"} variant={"transparent"}>
            Transparent
          </Button>
          <Button color={"teal"} variant={"white"}>
            White
          </Button>
        </Group>
      </div>
    </Wrapper>
  )
}

export default App
