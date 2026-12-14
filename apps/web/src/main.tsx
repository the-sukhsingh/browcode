import { IconContext } from "@phosphor-icons/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { SITE_MODE } from "./lib/site-config.js";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Root element #root not found");
}

async function mount() {
  if (SITE_MODE === "landing") {
    const { LandingPage } = await import("./routes/LandingPage.js");
    createRoot(rootEl!).render(
      <StrictMode>
        <div className="h-screen w-screen overflow-hidden bg-sunken text-foreground">
          <LandingPage />
        </div>
      </StrictMode>,
    );
    return;
  }

  const [{ RouterProvider }, { router }] = await Promise.all([
    import("@tanstack/react-router"),
    import("./router.js"),
  ]);

  createRoot(rootEl!).render(
    <StrictMode>
      <IconContext.Provider value={{ weight: "bold" }}>
        <RouterProvider router={router} />
      </IconContext.Provider>
    </StrictMode>,
  );
}

void mount();
