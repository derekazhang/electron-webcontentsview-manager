import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import { WCVProvider } from "@ewm/react";
import { App } from "./App.tsx";

const rootNode = document.getElementById("root");
if (!rootNode) {
  throw new Error("Missing #root element");
}

createRoot(rootNode).render(
  <StrictMode>
    <WCVProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </WCVProvider>
  </StrictMode>,
);
