import type { APIRoute } from "astro";
import config from "@/config";
import { EMAIL, LICENSE, REPO_URL } from "@/site";
import {
  getMarkdownPages,
  listPages,
  previewNotice,
} from "@/utils/markdownPages";

export const GET: APIRoute = async () => {
  const pages = await getMarkdownPages();
  const blueprints = pages.filter(({ kind }) => kind === "blueprint");
  const sections = [
    `# ${config.site.title}`,
    `> ${config.site.description}`,
    previewNotice,
    `The personal website of ${config.site.author}. Links below go to Markdown; drop the .md for the web page. Check dates: older posts describe the world as it was then. The writing is licensed under ${LICENSE.name} (${LICENSE.url}) unless a page says otherwise.`,
    `Suggestions from people and AIs are welcome, by issue at ${REPO_URL}/issues or email to ${EMAIL}.`,
    `## Site\n\n${listPages(pages.filter(({ kind }) => kind === "page"))}\n- [Full text](${new URL("/llms-full.txt", config.site.url)}): All the writing in one file.`,
    blueprints.length > 0 && `## Blueprints\n\n${listPages(blueprints)}`,
    `## Blog\n\n${listPages(pages.filter(({ kind }) => kind === "post"))}`,
  ];
  return new Response(`${sections.filter(Boolean).join("\n\n")}\n`);
};
