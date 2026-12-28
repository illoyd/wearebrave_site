import { existsSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import type { RehypePlugin } from "@astrojs/markdown-remark";
import { slug } from "github-slugger";

const CONTENT_DIR = resolve("src/content");

/**
 * The site address for a link between content files, as Obsidian writes them:
 * "../posts/My%20Post.md#Some%20Heading" → "/posts/my-post/#some-heading".
 * Undefined for any other link, or if the file isn't in src/content.
 */
export function contentLinkUrl(
  href: string,
  fromFile: string
): string | undefined {
  if (!isContentLink(href)) return;
  const [path, hash] = href.split("#").map(decodeURIComponent);
  const file = resolve(dirname(fromFile), path);
  const [section, ...segments] = relative(CONTENT_DIR, file)
    .replace(/\.md$/, "")
    .split("/");
  if (section === ".." || !existsSync(file)) return;

  const id = segments.map(segment => slug(segment)).join("/");
  const url =
    section !== "pages"
      ? `/${section}/${id}/`
      : id === "home"
        ? "/"
        : `/${id}/`;
  return hash ? `${url}#${slug(hash)}` : url;
}

/** A relative link to a Markdown file. */
const isContentLink = (href: string) =>
  /^(?![a-z][a-z\d+.-]*:|\/|#)[^#]+\.md(#|$)/i.test(href);

/** Rehype plugin that turns links between content files into site addresses. */
export const rehypeContentLinks: RehypePlugin = () => (tree, file) => {
  const visit = (node: Node) => {
    const href = node.properties?.href;
    if (node.tagName === "a" && typeof href === "string") {
      const url = contentLinkUrl(href, file.path);
      if (!url && isContentLink(href))
        throw new Error(
          `${relative(".", file.path)} links to "${href}", which isn't in src/content`
        );
      if (url) node.properties!.href = url;
    }
    node.children?.forEach(visit);
  };
  visit(tree as Node);
};

type Node = {
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};
