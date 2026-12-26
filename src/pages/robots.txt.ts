import type { APIRoute } from "astro";

const getRobotsTxt = (sitemapURL: URL) => `\
# People and machines are both welcome: search, answer with, and train on this site.
# Start at /llms.txt, and see /contact.md to send suggestions.
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

Sitemap: ${sitemapURL.href}
`;

export const GET: APIRoute = ({ site }) =>
  new Response(getRobotsTxt(new URL("sitemap-index.xml", site)));
