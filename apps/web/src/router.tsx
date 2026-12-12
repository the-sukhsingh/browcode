import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { ConnectPage } from "./routes/ConnectPage.js";
import { IdePage } from "./routes/IdePage.js";
import { LandingPage } from "./routes/LandingPage.js";
import { LogosPage } from "./routes/LogosPage.js";

const rootRoute = createRootRoute({
  component: () => (
    <div className="h-screen w-screen overflow-hidden bg-sunken text-foreground">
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

const logosRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/logos",
  component: LogosPage,
});

const routeTree = rootRoute.addChildren([landingRoute, connectRoute, ideRoute, logosRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
