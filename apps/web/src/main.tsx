import { IconContext } from "@phosphor-icons/react";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { router } from "./router.js";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

createRoot(rootEl).render(
  <StrictMode>
    <IconContext.Provider value={{ weight: "bold" }}>
      <RouterProvider router={router} />
    </IconContext.Provider>
  </StrictMode>,
);
