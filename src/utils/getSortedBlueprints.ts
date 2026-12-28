import { getCollection, type CollectionEntry } from "astro:content";
import { postFilter } from "./postFilter";

const lastTouched = ({ data }: CollectionEntry<"blueprints">) =>
  (data.modDatetime ?? data.pubDatetime).getTime();

/** Blueprints, most recently updated first. Drafts show in dev and on previews, future dates in dev only. */
export async function getSortedBlueprints() {
  const blueprints = await getCollection(
    "blueprints",
    blueprint => import.meta.env.DEV || postFilter(blueprint)
  );
  return blueprints.sort((a, b) => lastTouched(b) - lastTouched(a));
}
