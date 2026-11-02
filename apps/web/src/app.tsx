import { useEffect } from "preact/hooks";
import { LocationProvider, Route, Router, useLocation, useRoute } from "preact-iso";
import { CommandPalette } from "./components/CommandPalette.tsx";
import { GettingStarted } from "./components/GettingStarted.tsx";
import { ConnectionToast, Header, isImmersive } from "./components/Header.tsx";
import { NewVariantHost } from "./components/NewVariant.tsx";
import { Sidebar, sidebarWidth } from "./components/Sidebar.tsx";
import { homeProjectId, loaded, projectHref, reviewHref, startLiveUpdates } from "./store.ts";
import { Compare } from "./views/Compare.tsx";
import { ReviewView } from "./views/ReviewView.tsx";
import { Settings, ShortcutsSettings } from "./views/Settings.tsx";
import { CaptureView } from "./views/CaptureView.tsx";
import { ComponentView } from "./views/ComponentView.tsx";
import { Systems } from "./views/Systems.tsx";
import { SystemView } from "./views/SystemView.tsx";
import { Gallery } from "./views/Gallery.tsx";
import { Viewer } from "./views/Viewer.tsx";

function NotFound() {
  return (
    <p class="page-message">
      Page not found. <a href="/">Back to design</a>
    </p>
  );
}

/** Sends "/" to the last visited project. */
function ToHomeProject() {
  const { route } = useLocation();
  const target = loaded.value ? homeProjectId() : undefined;
  useEffect(() => {
    if (target) route(projectHref(target), true);
  }, [target]);
  if (!loaded.value) return <p class="page-message">Loading…</p>;
  if (!target)
    return (
      <div class="page empty-workspace">
        <GettingStarted />
      </div>
    );
  return null;
}

/** Feedback and Handoff were project tabs; their reviews now live under the project page. */
function FromOldSection() {
  const { params } = useRoute();
  const { path, route } = useLocation();
  const project = params.project ?? "";
  const target = params.id
    ? reviewHref({ project, id: params.id })
    : `${projectHref(project)}${path.endsWith("/feedback") ? "#reviews" : ""}`;
  useEffect(() => route(target, true), [target]);
  return null;
}

function Shell() {
  const { path } = useLocation();
  const immersive = isImmersive(path);
  const requestedPlatform = new URLSearchParams(location.search).get("desktop");
  if (requestedPlatform) sessionStorage.setItem("sprue.desktop", requestedPlatform);
  const desktopPlatform = requestedPlatform ?? sessionStorage.getItem("sprue.desktop");
  // Full-screen pages bring their own toolbar; the desktop app keeps its titlebar regardless.
  const showHeader = Boolean(desktopPlatform) || !immersive;
  // Settings scrolls under a see-through header rather than being cut off at its edge.
  const overlayHeader = path.startsWith("/settings");
  return (
    <div
      class={`app ${desktopPlatform ? `desktop-shell ${desktopPlatform}` : ""} ${showHeader ? "has-header" : ""} ${overlayHeader ? "overlay-header" : ""}`}
      // The expanded sidebar's chosen width; the header lines up with the sidebar through it.
      style={`--sidebar-width:${sidebarWidth.value}px`}
    >
      {showHeader && <Header desktop={Boolean(desktopPlatform)} platform={desktopPlatform ?? ""} />}
      {!immersive && <Sidebar />}
      <div class="app-column">
        <main class="app-main">
          <Router>
            <Route path="/" component={ToHomeProject} />
            <Route path="/projects/:project" component={Gallery} />
            <Route path="/projects/:project/systems" component={Systems} />
            <Route path="/projects/:project/reviews/:id" component={ReviewView} />
            <Route path="/projects/:project/feedback/:id" component={FromOldSection} />
            <Route path="/projects/:project/feedback" component={FromOldSection} />
            <Route path="/projects/:project/handoff" component={FromOldSection} />
            <Route path="/settings" component={Settings} />
            <Route path="/settings/shortcuts" component={ShortcutsSettings} />
            <Route path="/projects/:project/p/:id" component={Viewer} />
            <Route path="/compare" component={Compare} />
            <Route path="/projects/:project/systems/:id" component={SystemView} />
            <Route path="/projects/:project/systems/:id/c/:name" component={ComponentView} />
            <Route path="/projects/:project/systems/:id/captures/:label" component={CaptureView} />
            <Route default component={NotFound} />
          </Router>
        </main>
      </div>
      <ConnectionToast />
      <CommandPalette />
      <NewVariantHost />
    </div>
  );
}

export function App() {
  useEffect(() => startLiveUpdates(), []);
  return (
    <LocationProvider>
      <Shell />
    </LocationProvider>
  );
}
