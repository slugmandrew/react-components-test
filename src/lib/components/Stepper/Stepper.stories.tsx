import { Button, Group, Stepper } from "@mantine/core"
import { sizeControl } from "../../../storybook/mixins"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

const meta = {
  title: "Mantine/Stepper",
  component: Stepper,
  argTypes: {
    size: sizeControl,
  },
  decorators: [(Story) => <Demo />],
} satisfies Meta<typeof Stepper>

function Demo() {
  const [active, setActive] = useState(1)
  const nextStep = () => setActive((current) => (current < 5 ? current + 1 : current))
  const prevStep = () => setActive((current) => (current > 0 ? current - 1 : current))

  return (
    <>
      <Stepper active={active} onStepClick={setActive} size={"sm"}>
        <Stepper.Step label="First step" description="Create an account">
          Step 1 content: Create an account
        </Stepper.Step>
        <Stepper.Step label="Second step" description="Verify email">
          Step 2 content: Verify email
        </Stepper.Step>
        <Stepper.Step label="Final step" description="Get full access">
          Step 3 content: Get full access
        </Stepper.Step>
        <Stepper.Step label="Final step" description="Get crazy">
          Step 4 content: Get crazy
        </Stepper.Step>
        <Stepper.Step label="Final step" description="Get secty">
          Step 5 content: Get secty
        </Stepper.Step>
        <Stepper.Completed>Completed, click back button to get to previous step</Stepper.Completed>
      </Stepper>

      <Group justify="center" mt="xl">
        <Button variant="default" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={nextStep}>Next step</Button>
      </Group>
    </>
  )
}

export default meta
type Story = StoryObj<typeof Stepper>

export const Default = {}
