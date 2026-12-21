import { useCallback, useEffect, useState } from "react";
import Landing from "./pages/Landing";
import Workbench from "./pages/Workbench";
import SmoothScroll from "./components/SmoothScroll";

type Route = "/" | "/app";

function routeFromPath(pathname: string): Route {
  return pathname.replace(/\/+$/, "") === "/app" ? "/app" : "/";
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => routeFromPath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setRoute(routeFromPath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((next: Route) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, "", next);
    }
    setRoute(next);
    window.scrollTo(0, 0);
  }, []);

  return route === "/app" ? (
    <Workbench />
  ) : (
    <SmoothScroll>
      <Landing onNavigate={navigate} />
    </SmoothScroll>
  );
}
