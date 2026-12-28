/** Facts about this site that the theme's own config has no place for. */
export const REPO_URL = "https://github.com/illoyd/wearebrave_site";
export const EMAIL = "ian@wearebrave.app";
export const LINKEDIN_URL = "https://www.linkedin.com/in/ianwyattlloyd";
/** Pages rendered from src/content/pages at /<name>/. */
export const STANDALONE_PAGES = ["cv", "contact"] as const;
export const LICENSE = {
  name: "CC BY 4.0",
  url: "https://creativecommons.org/licenses/by/4.0/",
};

/** True in Cloudflare's builds of any branch but main, which get a preview address. */
export const IS_PREVIEW = !["main", undefined].includes(
  process.env.WORKERS_CI_BRANCH
);
export const PREVIEW_NOTICE =
  "This is a preview of unpublished work, which may be wrong or unfinished. Please don't quote or index it. For the authoritative version, go to";

/** Pre-filled GitHub issue form for feedback on one page. */
export function feedbackIssueUrl(title: string, pageUrl: string): string {
  const params = new URLSearchParams({
    template: "feedback.yml",
    title: `Feedback: ${title}`,
    page: pageUrl,
  });
  return `${REPO_URL}/issues/new?${params}`;
}

export function feedbackMailUrl(title: string, pageUrl: string): string {
  const subject = encodeURIComponent(`Feedback: ${title}`);
  const body = encodeURIComponent(`About ${pageUrl}\n\n`);
  return `mailto:${EMAIL}?subject=${subject}&body=${body}`;
}
