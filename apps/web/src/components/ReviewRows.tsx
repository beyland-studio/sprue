import { useState } from "preact/hooks";
import { changedSinceLastRound, loaded, projectReviews, reviewHref } from "../store.ts";
import type { Review } from "../types.ts";
import { copyText, relativeTime } from "../util.ts";
import { Icon } from "./Icon.tsx";

/** A project's reviews, pinned under its design systems. Nothing shows until there's one. */
export function ReviewRows({ projectId }: { projectId: string }) {
  if (!loaded.value) return null;
  const list = projectReviews(projectId);
  if (!list.length) return null;
  return (
    <section class="system-rows" id="reviews" aria-label="Reviews">
      {list.map((review) => (
        <ReviewRow key={review.id} review={review} />
      ))}
    </section>
  );
}

/** Where a review stands: its latest round, or that it's still a draft. */
export function reviewStatus(review: Review): string {
  const last = review.rounds.at(-1);
  return last ? `Round ${last.round} · ${relativeTime(last.publishedAt)}` : "Not published";
}

function ReviewRow({ review }: { review: Review }) {
  const [copied, setCopied] = useState(false);
  const changed = review.rounds.length ? changedSinceLastRound(review).size : 0;
  const latest = review.urls.latest;
  return (
    <div class="system-row review-row">
      <a class="system-row-link" href={reviewHref(review)}>
        <span class="system-row-thumb" aria-hidden="true">
          <Icon name="message" size={18} />
        </span>
        <span class="system-row-text">
          <span class="system-row-eyebrow">Review · {reviewStatus(review)}</span>
          <strong title={review.title}>{review.title}</strong>
        </span>
        {changed > 0 && (
          <span class="system-row-stats">
            <span class="chip review-changed" title="Changed since the last published round">
              {changed} changed
            </span>
          </span>
        )}
        <span class="system-row-arrow" aria-hidden="true">
          <Icon name="chevron-right" size={16} />
        </span>
      </a>
      {latest && (
        <button
          type="button"
          class="icon-button review-row-copy"
          aria-label={`Copy link to ${review.title}`}
          title={copied ? "Copied" : "Copy link (always opens the latest round)"}
          onClick={async () => {
            if (await copyText(latest)) {
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }
          }}
        >
          <Icon name={copied ? "check" : "share"} size={15} />
        </button>
      )}
    </div>
  );
}
