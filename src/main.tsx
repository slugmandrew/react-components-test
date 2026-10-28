import React from "react"
import ReactDOM from "react-dom/client"
// Load the provider and Mantine base styles before App imports component styles.
import { FormpipeMantineProvider } from "./lib/components/FormpipeMantineProvider/FormpipeMantineProvider"
import App from "./App"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <FormpipeMantineProvider>
      <App />
    </FormpipeMantineProvider>
  </React.StrictMode>,
)
