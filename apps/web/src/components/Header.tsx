import { useEffect, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { connected, designSearch, projectEntries } from "../store.ts";
import { Icon } from "./Icon.tsx";
import { shortcutLabel } from "../keybindings.ts";
import { ProjectGitControl } from "./GitControl.tsx";
import { DesignFilters } from "./DesignFilters.tsx";
import { NewDesignButton } from "./NewDesignButton.tsx";
import { SearchInput } from "./SearchInput.tsx";
import { setSidebarExpanded, sidebarExpanded, useActiveProject } from "./Sidebar.tsx";

/** Routes that render their own full-width toolbar instead of the app header. */
export function isImmersive(path: string): boolean {
  return /^\/projects\/[^/]+\/p\//.test(path) || path === "/compare";
}

export function Header({
  desktop,
  platform,
}: {
  desktop?: boolean;
  platform?: string;
} = {}) {
  const { path } = useLocation();
  const active = useActiveProject();
  if (!desktop && isImmersive(path)) return null;
  // App-level pages (settings) aren't part of a project.
  const project = path.startsWith("/settings")
    ? undefined
    : projectEntries.value.find((p) => p.id === active);
  const onDesigns = Boolean(project) && /^\/projects\/[^/]+\/?$/.test(path);
  return (
    <header class={`app-header ${desktop ? `desktop-titlebar ${platform ?? ""}` : ""}`}>
      <div class="app-header-start">
        <button
          type="button"
          class="icon-button"
          aria-label={sidebarExpanded.value ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={sidebarExpanded.value}
          title={`${sidebarExpanded.value ? "Collapse" : "Expand"} sidebar ${shortcutLabel("sidebar")}`.trim()}
          onClick={() => setSidebarExpanded(!sidebarExpanded.value)}
        >
          <Icon name={sidebarExpanded.value ? "sidebar-filled" : "sidebar"} size={18} />
        </button>
        {onDesigns && <DesignFilters projectId={project!.id} />}
      </div>
      <div class="app-header-end">
        {onDesigns && (
          <SearchInput
            value={designSearch.value}
            onInput={(value) => (designSearch.value = value)}
            placeholder="Search designs"
          />
        )}
        {project && <ProjectGitControl key={project.id} project={project.id} />}
        {project && !isImmersive(path) && <NewDesignButton project={project.id} />}
      </div>
    </header>
  );
}

/** Live updates are the default, so only surface the connection when it's lost. */
export function ConnectionToast() {
  const [show, setShow] = useState(false);
  const isConnected = connected.value;
  useEffect(() => {
    if (isConnected) {
      setShow(false);
      return;
    }
    // Grace period: avoids a flash before the first event arrives and during quick reconnects.
    const timer = setTimeout(() => setShow(true), 2500);
    return () => clearTimeout(timer);
  }, [isConnected]);
  if (!show) return null;
  return (
    <div class="connection-toast" role="status">
      Reconnecting to the server… live updates are paused
    </div>
  );
}
