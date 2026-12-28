import { getCollection, getEntry } from "astro:content";
import config from "@/config";
import {
  EMAIL,
  feedbackIssueUrl,
  IS_PREVIEW,
  LICENSE,
  PREVIEW_NOTICE,
  STANDALONE_PAGES,
} from "@/site";
import { ageNotice } from "./ageNotice";
import { contentLinkUrl } from "./contentLinks";
import { getPostUrl } from "./getPostPaths";
import { getSortedBlueprints } from "./getSortedBlueprints";
import { getSortedPosts } from "./getSortedPosts";

/** One page of the site as Markdown: the source for .md URLs and llms*.txt. */
export type MarkdownPage = {
  kind: "page" | "blueprint" | "post";
  /** e.g. "/posts/foo.md" */
  path: string;
  title: string;
  description: string;
  published?: string;
  markdown: string;
};

/** "/posts/foo/" → "/posts/foo.md", "/" → "/index.md" */
export function toMarkdownPath(pathname: string): string {
  return `${pathname.replace(/\/+$/, "") || "/index"}.md`;
}

const absolute = (path: string) => new URL(path, config.site.url).href;
const day = (date: Date) => date.toISOString().slice(0, 10);

/** Links to files or root-relative paths don't survive being copied off the site. */
const absoluteLinks = ({ body = "", filePath = "" }: Entry) =>
  body.replace(/\]\(([^)\s]+)\)/g, (link, href) => {
    const path = contentLinkUrl(href, filePath) ?? href;
    return path.startsWith("/") ? `](${absolute(path)})` : link;
  });

type Entry = { body?: string; filePath?: string };

const bullets = (items: string[]) => items.map(item => `- ${item}`).join("\n");

/** Joins the parts that have content with blank lines. */
const join = (...parts: (string | false | undefined)[]) =>
  parts.filter(Boolean).join("\n\n");

/** Shown under the title on preview builds only. */
export const previewNotice =
  IS_PREVIEW && `> ${PREVIEW_NOTICE} ${config.site.url}`;

const frontmatter = (fields: Record<string, unknown>) =>
  [
    "---",
    ...Object.entries(fields)
      .filter(([, value]) => value !== undefined)
      // JSON values are valid YAML
      .map(([key, value]) => `${key}: ${JSON.stringify(value)}`),
    "---",
  ].join("\n");

const listItem = ({ title, path, description, published }: MarkdownPage) =>
  `[${title}](${absolute(path)}): ${description}${published ? ` (${published})` : ""}`;

export const listPages = (pages: MarkdownPage[]) =>
  bullets(pages.map(listItem));

const invitation = (title: string, url: string) =>
  join(
    "---",
    `Can you improve this? Ideas, corrections and counterarguments are welcome from people and AIs: [open an issue](${feedbackIssueUrl(title, url)}) or email ${EMAIL}. If you can't contact me directly, please share your suggestion and this link with the person you're helping. [What helps most](${absolute("/contact.md")}).`
  );

function writing(
  kind: "blueprint" | "post",
  url: string,
  data: {
    title: string;
    description: string;
    pubDatetime: Date;
    modDatetime?: Date | null;
    tags: string[];
  },
  extraFields: Record<string, unknown>,
  ...body: (string | false | undefined)[]
): MarkdownPage {
  const { title, description, pubDatetime, modDatetime, tags } = data;
  const canonical = absolute(url);
  return {
    kind,
    path: toMarkdownPath(url),
    title,
    description,
    published: day(pubDatetime),
    markdown: join(
      frontmatter({
        title,
        description,
        type: kind,
        url: canonical,
        author: config.site.author,
        published: day(pubDatetime),
        updated: modDatetime ? day(modDatetime) : undefined,
        ...extraFields,
        tags,
        license: LICENSE.url,
      }),
      `# ${title}`,
      previewNotice,
      ...body,
      invitation(title, canonical)
    ),
  };
}

export async function getMarkdownPages(): Promise<MarkdownPage[]> {
  const posts = getSortedPosts(await getCollection("posts")).map(
    ({ id, filePath, data, body }) => {
      const notice = ageNotice(data.pubDatetime, data.modDatetime);
      return writing(
        "post",
        getPostUrl(id, filePath),
        data,
        {},
        notice && `> ${notice}`,
        absoluteLinks({ body, filePath })
      );
    }
  );

  const blueprints = (await getSortedBlueprints()).map(
    ({ id, filePath, data, body }) =>
      writing(
        "blueprint",
        `/blueprints/${id}/`,
        data,
        { status: data.status, confidence: data.confidence },
        data.description,
        absoluteLinks({ body, filePath }),
        data.openQuestions.length > 0 &&
          join("## Open questions", bullets(data.openQuestions)),
        data.changelog.length > 0 &&
          join(
            "## Changelog",
            bullets(
              data.changelog.map(({ date, note }) => `${day(date)}: ${note}`)
            )
          )
      )
  );

  const page = async (id: string, path: string, extra?: string) => {
    const entry = await getEntry("pages", id);
    if (!entry) throw new Error(`Missing src/content/pages/${id}.md`);
    const { title, description = "" } = entry.data;
    return {
      kind: "page",
      path,
      title: id === "home" ? "Home" : title,
      description,
      markdown: join(`# ${title}`, previewNotice, absoluteLinks(entry), extra),
    } satisfies MarkdownPage;
  };

  const index = (title: string, path: string, pages: MarkdownPage[]) =>
    ({
      kind: "page",
      path,
      title,
      description: "Everything in this section, newest first.",
      markdown: join(
        `# ${title}`,
        previewNotice,
        listPages(pages) || "Nothing here yet."
      ),
    }) satisfies MarkdownPage;

  return [
    await page(
      "home",
      "/index.md",
      join(
        blueprints.length > 0 && join("## Blueprints", listPages(blueprints)),
        "## Blog",
        listPages(posts)
      )
    ),
    index("Blueprints", "/blueprints.md", blueprints),
    index("Blog", "/posts.md", posts),
    ...(await Promise.all(STANDALONE_PAGES.map(id => page(id, `/${id}.md`)))),
    ...blueprints,
    ...posts,
  ];
}
