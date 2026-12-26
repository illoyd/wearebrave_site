import type { APIRoute } from "astro";
import { getMarkdownPages } from "@/utils/markdownPages";

export const GET: APIRoute = async () => {
  const writing = (await getMarkdownPages()).filter(
    ({ kind }) => kind !== "page"
  );
  return new Response(
    `${writing.map(({ markdown }) => markdown).join("\n\n")}\n`
  );
};
