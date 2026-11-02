import { groupFamilies } from "@beyland/sprue-core/family";
import { useMemo } from "preact/hooks";
import { designSearch, designStatus, prototypes } from "../store.ts";
import type { PrototypeStatus, PrototypeWithUrls } from "../types.ts";
import { familyUpdatedAt } from "./PrototypeCard.tsx";
import { STATUSES, STATUS_LABELS } from "./StatusBadge.tsx";

export function clearDesignFilters(): void {
  designSearch.value = "";
  designStatus.value = "";
}

/** A project's design families through the search and status filters. */
export function useDesignFilters(projectId: string) {
  const search = designSearch.value;
  const status = designStatus.value;
  const all = useMemo(
    () => prototypes.value.filter((p) => p.project === projectId),
    [prototypes.value, projectId],
  );
  const groups = useMemo(
    () => [...new Set(all.flatMap((p) => (p.group ? [p.group] : [])))].sort(),
    [all],
  );
  const allFamilies = useMemo(() => groupFamilies(all), [all]);

  // A family matches the search when any of its versions does (title, tags, group, …); status filters on the latest version (what the card shows).
  const { visible, statusCounts } = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^#/, "");
    const matchesQuery = (p: PrototypeWithUrls) =>
      !q ||
      [p.localId, p.title, p.description ?? "", p.group ?? "", ...p.tags].some((v) =>
        v.toLowerCase().includes(q),
      );
    const searched = allFamilies.filter((family) => family.some(matchesQuery));
    const counts = new Map<PrototypeStatus, number>();
    for (const family of searched) {
      const s = family[family.length - 1]!.status;
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    return {
      statusCounts: counts,
      visible: searched
        .filter((family) => !status || family[family.length - 1]!.status === status)
        .sort((a, b) => familyUpdatedAt(b).localeCompare(familyUpdatedAt(a))),
    };
  }, [allFamilies, search, status]);

  const statusOptions = STATUSES.filter(
    (s) => allFamilies.some((f) => f[f.length - 1]!.status === s) || s === status,
  );
  return {
    allFamilies,
    groups,
    visible,
    statusCounts,
    statusOptions,
    filtersActive: Boolean(search || status),
  };
}

/** The status filter, and how many designs the filters leave, for the app header. */
export function DesignFilters({ projectId }: { projectId: string }) {
  const { allFamilies, visible, statusCounts, statusOptions, filtersActive } =
    useDesignFilters(projectId);
  const status = designStatus.value;
  return (
    <div class="design-filters">
      {statusOptions.length > 1 && (
        <div class="segmented" role="group" aria-label="Filter by status">
          <button
            type="button"
            class={status === "" ? "active" : ""}
            aria-pressed={status === ""}
            onClick={() => (designStatus.value = "")}
          >
            All
          </button>
          {statusOptions.map((s) => (
            <button
              type="button"
              key={s}
              class={status === s ? "active" : ""}
              aria-pressed={status === s}
              onClick={() => (designStatus.value = status === s ? "" : s)}
            >
              {STATUS_LABELS[s]}
              <span class="count">{statusCounts.get(s) ?? 0}</span>
            </button>
          ))}
        </div>
      )}
      {filtersActive && (
        <span class="design-filter-count">
          <span class="result-count" role="status">
            {visible.length} of {allFamilies.length}
          </span>
          <button type="button" class="link-button" onClick={clearDesignFilters}>
            Clear
          </button>
        </span>
      )}
    </div>
  );
}
