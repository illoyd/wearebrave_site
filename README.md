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

- **Blog post:** add a Markdown file to `src/content/posts/`.
- **Blueprint:** copy `src/content/blueprints/_template.md` and drop the underscore.
- **Home, CV, Contact:** edit the files in `src/content/pages/`.

The file name becomes the URL. This repo is public, so drafts committed here are public too.

## Cloudflare setup

The site is a Cloudflare Worker that serves `dist/`. Most of its setup is in this repo:

- `wrangler.jsonc`: the Worker, its domains and pull request previews.
- `public/_redirects` and `public/_headers`: redirects and response headers.

Each branch gets a preview at `<branch>.ian-preview.wearebrave.app`, with `/` in the branch name replaced by `-`. Previews tell crawlers and AI agents to use the live site instead: every branch except `main` builds a `robots.txt` that disallows everything and a notice on each page (`IS_PREVIEW` in `src/site.ts`).

The GitHub connection has to be made by hand, in the Cloudflare dashboard under the Worker's **Settings → Builds**:

| Setting                | Value                    |
| ---------------------- | ------------------------ |
| Repository             | `illoyd/wearebrave_site` |
| Production branch      | _to fill in_             |
| Build command          | _to fill in_             |
| Deploy command         | _to fill in_             |
| Preview command        | _to fill in_             |
| Variables (names only) | _to fill in_             |

### Going live

`ian.wearebrave.app` still points at the old blog. **Deploying a route for it replaces the existing DNS record without asking**, so add this to `routes` in `wrangler.jsonc` only when the site is ready to switch:

```jsonc
{ "pattern": "ian.wearebrave.app", "custom_domain": true }
```

## For LLMs

`src/utils/markdownPages.ts` is the one source for the `.md` version of every page, `/llms.txt` and `/llms-full.txt`.

## Licence

Code is [MIT](LICENSE). Writing in `src/content/` is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) unless a page says otherwise.
