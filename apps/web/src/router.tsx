import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { SITE_MODE } from "./lib/site-config.js";
import { ConnectPage } from "./routes/ConnectPage.js";
import { IdePage } from "./routes/IdePage.js";
import { PairPage } from "./routes/PairPage.js";
import { TrainPage } from "./routes/TrainPage.js";

const LazyLandingPage = lazy(() =>
  import("./routes/LandingPage.js").then((m) => ({ default: m.LandingPage })),
);

function HomePage() {
  if (SITE_MODE === "app") {
    return <PairPage />;
  }
  return (
    <Suspense fallback={null}>
      <LazyLandingPage />
    </Suspense>
  );
}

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
  component: HomePage,
});

const pairRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pair",
  component: PairPage,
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

const trainRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/train",
  component: TrainPage,
});

const routeTree = rootRoute.addChildren([landingRoute, pairRoute, connectRoute, ideRoute, trainRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
