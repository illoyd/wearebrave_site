# CLAUDE.md — wearebrave_site

Ian's public personal website (Astro, based on AstroPaper v7.2.1). See `README.md` for commands and where content lives.

- **This repo is public.** Never commit private details, unpublished drafts, or anything from the other wearebrave repos.
- **Commit email:** use the GitHub noreply address set in this repo's local git config, not a work address.
- **Don't rewrite Ian's words.** Fix formatting freely, but propose wording changes instead of making them. Don't invent claims, blueprints or CV details.
- **Readability comes first:** Source Serif 4 at 20px for long-form text, IBM Plex Sans for headings, interface and the CV, IBM Plex Mono for code. One column, generous spacing. Links are underlined because the accent is close to the text colour.
- **Keep template edits small** so AstroPaper updates stay easy. Prefer `astro-paper.config.ts`, `src/site.ts`, `src/styles/theme.css`, `src/custom/` and new files.
- **New page types** must be added to `src/utils/markdownPages.ts`, so they get a `.md` version and appear in `llms.txt`.
- **Changed URLs** need a line in `public/_redirects`.
- Text addressed to AI readers must be visible on the page, never hidden.
- **`authors/*` branches belong to their author**, who edits them live in an Obsidian vault. Never push to them, edit the vault or run the `docs:*` tasks unless asked.
- Before a PR: `pnpm format && pnpm lint && pnpm build`.
