import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import { FormpipeMantineProvider } from "../lib/global/FormpipeThemeProvider"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <FormpipeMantineProvider>
      <App />
    </FormpipeMantineProvider>
  </React.StrictMode>
)
