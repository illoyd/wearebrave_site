import { defineAstroPaperConfig } from "./src/types/config";
import { EMAIL, LINKEDIN_URL, REPO_URL } from "./src/site";

export default defineAstroPaperConfig({
  site: {
    url: "https://ian.wearebrave.app/",
    title: "Ian Lloyd",
    description:
      "Blueprints and writing on digital identity, banking and fairer, more inclusive finance.",
    author: "Ian Lloyd",
    profile: "https://ian.wearebrave.app/",
    lang: "en",
    timezone: "Australia/Perth",
    dir: "ltr",
  },
  posts: {
    perPage: 10,
    perIndex: 5,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: false,
    showBackButton: true,
    editPost: {
      enabled: true,
      url: `${REPO_URL}/edit/main/`,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    {
      name: "github",
      url: "https://github.com/illoyd",
      linkTitle: "Ian Lloyd on GitHub",
    },
    {
      name: "linkedin",
      url: LINKEDIN_URL,
      linkTitle: "Ian Lloyd on LinkedIn",
    },
    { name: "mail", url: `mailto:${EMAIL}`, linkTitle: "Email Ian Lloyd" },
  ],
  shareLinks: [
    {
      name: "linkedin",
      url: "https://www.linkedin.com/sharing/share-offsite/?url=",
      linkTitle: "Share on LinkedIn",
    },
    { name: "mail", url: "mailto:?subject=Worth%20a%20read&body=" },
  ],
});
