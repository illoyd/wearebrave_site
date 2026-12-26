import type { APIRoute, GetStaticPaths } from "astro";
import { getMarkdownPages, type MarkdownPage } from "@/utils/markdownPages";

export const getStaticPaths = (async () =>
  (await getMarkdownPages()).map(page => ({
    params: { path: page.path.replace(/^\/|\.md$/g, "") },
    props: page,
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<MarkdownPage> = ({ props }) =>
  new Response(`${props.markdown}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
