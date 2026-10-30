import { expect, test } from "playwright/fixtures/CustomTest"

test("AppStatusObj - retry connection", async ({ page, appStatusPage }) => {
  const appStatus = appStatusPage.AppStatus

  await appStatus.expectMessage("Connection failed")
  await appStatus.retry()
  await expect(page.getByTestId("Showcase-Result")).toHaveText("Reconnect requested")
})

test("AppStatusObj - loading and slow startup callback", async ({ page, appStatusPage }) => {
  const appStatus = appStatusPage.AppStatus

  await page.getByRole("button", { name: "Start loading" }).click()
  await appStatus.expectMessage("Starting example")
  await appStatus.Loading.expectLabel("Loading")
  await expect(page.getByTestId("Showcase-Result")).toHaveText("Startup timeout")
})
