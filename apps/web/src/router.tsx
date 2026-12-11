import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { ConnectPage } from "./routes/ConnectPage.js";
import { IdePage } from "./routes/IdePage.js";
import { LandingPage } from "./routes/LandingPage.js";

const rootRoute = createRootRoute({
  component: () => (
    <div className="h-screen w-screen overflow-hidden bg-[#0b0e14] text-[#e6edf3]">
      <Outlet />
    </div>
  ),
});

const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const connectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/connect",
  component: ConnectPage,
});

const ideRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ide",
  component: IdePage,
});

const routeTree = rootRoute.addChildren([landingRoute, connectRoute, ideRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
