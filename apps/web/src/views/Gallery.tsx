import { useEffect, useState } from "preact/hooks";
import { useLocation, useRoute } from "preact-iso";
import { clearDesignFilters, useDesignFilters } from "../components/DesignFilters.tsx";
import { PrototypeDialog } from "../components/Dialogs.tsx";
import { GettingStarted } from "../components/GettingStarted.tsx";
import { Icon } from "../components/Icon.tsx";
import { PrototypeCard } from "../components/PrototypeCard.tsx";
import { ReviewRows } from "../components/ReviewRows.tsx";
import {
  beginReviewDraft,
  byId,
  familyTitle,
  loadError,
  loaded,
  projectEntries,
  prototypes,
  selection,
  createRequest,
} from "../store.ts";
import { DesignSystemRows } from "./Systems.tsx";

/** A project's designs. Its search and filters live in the app header (see DesignFilters). */
export function Gallery() {
  const { params } = useRoute();
  const { route } = useLocation();
  const projectId = params.project ?? "";
  const [creating, setCreating] = useState<"design" | "system" | null>(null);
  // "New design…" / "New design system…" from the header or the command palette.
  const request = createRequest.value;
  useEffect(() => {
    if (!request || request.kind === "project" || request.project !== projectId) return;
    createRequest.value = null;
    setCreating(request.kind);
  }, [request, projectId]);
  const project = projectEntries.value.find((p) => p.id === projectId);
  const { groups, visible, filtersActive } = useDesignFilters(projectId);

  // Filters and the compare selection belong to one project.
  useEffect(() => {
    clearDesignFilters();
    selection.value = [];
  }, [projectId]);

  if (!loaded.value) return <p class="page-message">Loading…</p>;
  if (loadError.value && !prototypes.value.length)
    return <p class="page-message error">{loadError.value}</p>;
  if (!project)
    return (
      <p class="page-message">
        No project <code>{projectId}</code>. <a href="/">Go to your projects</a>
      </p>
    );
  const dialogs = creating === "design" && (
    <PrototypeDialog projectId={projectId} groups={groups} onClose={() => setCreating(null)} />
  );

  const selected = selection.value;

  return (
    <div class={`gallery ${selected.length ? "selecting" : ""}`}>
      <GettingStarted projectId={projectId} />

      {visible.length === 0 && filtersActive && (
        <p class="page-message">
          Nothing matches.{" "}
          <button type="button" class="link-button" onClick={clearDesignFilters}>
            Clear filters
          </button>
        </p>
      )}

      <div class="grid">
        {visible.map((family) => (
          <PrototypeCard key={family[0]!.id} family={family} groups={groups} />
        ))}
      </div>

      <div class="pinned-rows">
        <DesignSystemRows
          projectId={projectId}
          creating={creating === "system"}
          onCreatingChange={(next) => setCreating(next ? "system" : null)}
        />
        <ReviewRows projectId={projectId} />
      </div>

      {selected.length > 0 && (
        <div class="selection-bar" role="region" aria-label="Selection">
          <span>
            {selected.length < 2 ? "Select one more to compare" : `${selected.length} selected`}
          </span>
          <button
            type="button"
            class="button"
            title="Package the selected versions as a review to share for feedback"
            onClick={() => {
              const picked = selected
                .map((id) => byId.value.get(id))
                .filter((p) => p !== undefined);
              const first = picked[0];
              const href = beginReviewDraft(
                projectId,
                first ? `${familyTitle(first)} feedback` : "Untitled review",
                picked.map((p) => p.localId),
              );
              selection.value = [];
              route(href);
            }}
          >
            <Icon name="message" size={14} /> Request feedback
          </button>
          <a
            class={`button primary ${selected.length < 2 ? "disabled" : ""}`}
            href={selected.length >= 2 ? `/compare?ids=${selected.join(",")}` : undefined}
            aria-disabled={selected.length < 2}
          >
            Compare
          </a>
          <button
            type="button"
            class="icon-button"
            aria-label="Clear selection"
            onClick={() => (selection.value = [])}
          >
            <Icon name="x" />
          </button>
        </div>
      )}
      {dialogs}
    </div>
  );
}
