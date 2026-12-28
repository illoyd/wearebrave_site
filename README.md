# wearebrave_site

Ian Lloyd's personal website: blueprints, blog and CV. Built with [Astro](https://astro.build) and based on [AstroPaper](https://github.com/satnaing/astro-paper) v7.2.1.

**Have an idea or a correction?** [Open an issue](https://github.com/illoyd/wearebrave_site/issues/new?template=feedback.yml). People and AI agents are both welcome.

## Run it

Needs Node 24 and pnpm (`mise install` sets up both).

```sh
pnpm install
pnpm dev                      # http://localhost:4321, includes draft blueprints
pnpm build                    # type-check, build and index for search
pnpm exec wrangler dev        # serve dist/ as Cloudflare does, with redirects and headers
```

## Write something

- **Blog post:** copy `templates/post.md` to `src/content/posts/`.
- **Blueprint:** copy `templates/blueprint.md` to `src/content/blueprints/`.
- **Home, CV, Contact:** edit the files in `src/content/pages/`.

The file name becomes the URL. Files marked `draft: true` show on previews but not the live site. This repo is public, so drafts committed here are public too.

### From Obsidian

An Obsidian vault in iCloud Drive can be a worktree of this repo, on a long-lived `authors/<name>` branch. Write on any device, then run these on the one Mac that holds the repo, from any of its worktrees:

- `mise run docs:sync` commits `src/content/`, brings the branch up to date with `main` and pushes it, which updates its preview.
- `mise run docs:publish` syncs, opens a PR, waits for the build, squash merges it to `main` and syncs again.

Links between files, such as `../posts/some-post.md`, work in Obsidian and become site addresses in the build, which fails if the file isn't in `src/content/`.

**Only `src/content/` is ever committed.** Notes anywhere else in the vault stay private. If you merge the PR on GitHub instead, the next sync catches up.

## Cloudflare setup

The site is a Cloudflare Worker that serves `dist/`. Most of its setup is in this repo:

- `wrangler.jsonc`: the Worker, its domains and pull request previews.
- `public/_redirects` and `public/_headers`: redirects and response headers.

Merging to `main` deploys to `ian.wearebrave.app`. Each branch gets a preview at `<branch>.ian-preview.wearebrave.app`, with `/` in the branch name replaced by `-`. Previews tell crawlers and AI agents to use the live site instead: every branch except `main` builds a `robots.txt` that disallows everything and a notice on each page (`IS_PREVIEW` in `src/site.ts`).

The GitHub connection has to be made by hand, in the Cloudflare dashboard under the Worker's **Settings → Builds**:

| Setting           | Value                    |
| ----------------- | ------------------------ |
| Repository        | `illoyd/wearebrave_site` |
| Production branch | `main`                   |
| Build command     | `pnpm run build`         |
| Deploy command    | `npx wrangler deploy`    |
| Preview command   | `npx wrangler preview`   |

## For LLMs

`src/utils/markdownPages.ts` is the one source for the `.md` version of every page, `/llms.txt` and `/llms-full.txt`.

## Licence

Code is [MIT](LICENSE). Writing in `src/content/` is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) unless a page says otherwise.
