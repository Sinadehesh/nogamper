import "server-only";

import { home } from "@/lib/content";
import { allEditorial } from "@/lib/server/editorial";

/** One of the guides listed beside the explainers: its address, its title and its one-line takeaway. */
export type BrainGuide = { href: string; title: string; takeaway: string };

const TOPIC = "what-gambling-does";

/**
 * The guides on what gambling does, as published: each one's own title and
 * description, in the order the copy names (a guide it does not name follows
 * them). Read from the guides themselves, so one that is renamed or removed
 * never leaves a dead link here.
 */
export function brainGuides(): BrainGuide[] {
  const order: readonly string[] = home.brain.guideOrder;
  const at = (slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length);
  return allEditorial()
    .filter((guide) => guide.topic === TOPIC)
    .sort((a, b) => at(a.slug) - at(b.slug))
    .map((guide) => ({ href: `/articles/${guide.slug}`, title: guide.title, takeaway: guide.description }));
}
