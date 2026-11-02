import { useState } from "preact/hooks";
import { call } from "../api.ts";
import type { PrototypeStatus } from "../types.ts";

export const STATUSES: PrototypeStatus[] = ["draft", "review", "approved", "archived"];

export const STATUS_LABELS: Record<PrototypeStatus, string> = {
  draft: "Draft",
  review: "In review",
  approved: "Approved",
  archived: "Archived",
};

export function StatusBadge({ status }: { status: PrototypeStatus }) {
  return <span class={`badge status-${status}`}>{STATUS_LABELS[status]}</span>;
}

/** Saves a new status right away; resolves to an error message, if any. */
export async function setStatus(id: string, status: PrototypeStatus): Promise<string | null> {
  try {
    await call("prototype.update", { id, status });
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

/** The status badge as an inline picker: changing it saves immediately. */
export function StatusSelect({ id, status }: { id: string; status: PrototypeStatus }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const update = async (next: PrototypeStatus) => {
    setSaving(true);
    setError(await setStatus(id, next));
    setSaving(false);
  };
  return (
    <>
      <select
        class={`status-select status-${status}`}
        value={status}
        disabled={saving}
        aria-label="Status"
        title="Change status"
        onChange={(e) => void update(e.currentTarget.value as PrototypeStatus)}
      >
        {STATUSES.map((s) => (
          <option value={s} key={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      {error && (
        <span class="error small" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
