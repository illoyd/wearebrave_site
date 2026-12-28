import type { APIRoute } from "astro";
import { IS_PREVIEW } from "@/site";

const getRobotsTxt = (sitemapURL: URL) => `\
# People and machines are both welcome: search, answer with, and train on this site.
# Start at /llms.txt, and see /contact.md to send suggestions.
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

Sitemap: ${sitemapURL.href}
`;

const getPreviewRobotsTxt = (site: URL) => `\
# This is a preview of unpublished work. Please read the authoritative site instead:
# ${site.href}
User-agent: *
Content-Signal: search=no, ai-input=no, ai-train=no
Disallow: /
`;

export const GET: APIRoute = ({ site }) =>
  new Response(
    IS_PREVIEW
      ? getPreviewRobotsTxt(site!)
      : getRobotsTxt(new URL("sitemap-index.xml", site))
  );
