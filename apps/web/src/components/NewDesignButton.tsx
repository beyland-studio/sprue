import { useRef, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { beginReviewDraft, createRequest, projectHref } from "../store.ts";
import { Icon } from "./Icon.tsx";
import { MenuPopup, type MenuPosition } from "./Menu.tsx";

/** "New design ▾" for a project. Its dialogs belong to the project page, so it goes there first. */
export function NewDesignButton({ project }: { project: string }) {
  const { path, route } = useLocation();
  const [menu, setMenu] = useState<MenuPosition | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const create = (kind: "design" | "system") => {
    if (path !== projectHref(project)) route(projectHref(project));
    createRequest.value = { kind, project };
  };
  return (
    <div class="design-create-buttons">
      <button type="button" class="button primary" onClick={() => create("design")}>
        <Icon name="plus" size={14} /> New design
      </button>
      <button
        ref={menuButton}
        type="button"
        class="button primary icon-only"
        aria-label="More new design options"
        aria-haspopup="menu"
        aria-expanded={Boolean(menu)}
        onClick={(event) => {
          if (menu) return setMenu(null);
          const rect = event.currentTarget.getBoundingClientRect();
          setMenu({ x: rect.right, y: rect.bottom + 4, alignRight: true });
        }}
      >
        <Icon name="chevron-down" size={14} />
      </button>
      {menu && (
        <MenuPopup
          label="New design options"
          position={menu}
          anchor={menuButton}
          fitContent
          onClose={() => setMenu(null)}
          items={[
            { label: "New design system", onSelect: () => create("system") },
            {
              label: "New review",
              detail: "Share designs for feedback",
              onSelect: () => route(beginReviewDraft(project, "Untitled review")),
            },
          ]}
        />
      )}
    </div>
  );
}
