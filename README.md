<div align="center">

<img src="https://github.com/Fralleee/cooking-with-fralle-v2/assets/6375613/7c24b84a-d713-4036-9646-f83803255e6d" height="200" />

# Cooking with Fralle

Your go-to recipe app for all your favorite dishes. Adjust the servings on the fly and explore recipes from fluffy cupcakes to refreshing drinks, in English and Swedish.

[cooking.fralle.net](https://cooking.fralle.net/)

</div>

## How it works

- **A static site.** [Astro](https://astro.build/) turns the recipes into plain HTML at build time. A recipe page is one small HTML file with its CSS inlined and about 2 kB of JavaScript for the servings buttons. There is no database, and the only server-side code is a small Worker that sends `/` to the visitor's language.
- **Recipes are files.** Every recipe is a YAML file in [src/content/recipes](src/content/recipes), with its image in [src/content/recipes/images](src/content/recipes/images). Every ingredient is written once, in both languages, in [src/content/ingredients](src/content/ingredients).
- **An admin for your phone.** [`/admin/`](https://cooking.fralle.net/admin/) is [Sveltia CMS](https://sveltiacms.app/). It edits the same files and saves each change as a commit to this repository.
- **Every commit deploys.** Cloudflare builds and publishes the site when `main` changes, so an edit in the admin is live about a minute later.

## Editing recipes

Open `/admin/` on any device and sign in (see [Admin sign-in](#admin-sign-in)).

- **New recipe:** Recipes → the pen button. Fill in both names, pick or take a photo, add ingredients and steps, save.
- **Ingredients** are picked from a list. If one is missing, use "Add Ingredient" right under the picker; you write it once and it is translated everywhere.
- **Amounts** are entered the way you would say them: `2` + `msk`, `4` + `dl`, `480` + `g`. Leave the unit empty for a count (2 eggs) and the amount empty for "to taste". The site converts units when the servings change.
- **Images** are shrunk and converted in the browser before upload, and the site generates the sizes it needs. Illustrations with a transparent background, at least 512 px wide, look best.

The file name of a recipe is its address: `cinnamon-rolls.yaml` is served at `/en/cinnamon-rolls/` and `/sv/cinnamon-rolls/`.

## Development

Requires [Bun](https://bun.sh/) and Node 22.23 or later (Astro itself runs on Node).

```sh
bun install
bun run dev        # http://localhost:4321
bun run verify     # types, lint and unit tests
bun run preview    # production build served the way Cloudflare serves it
```

To try the admin without touching GitHub, run `bun run dev`, open `http://localhost:4321/admin/index.html` in Chrome or Edge and choose "Work with Local Repository". It then edits the files in your clone directly.

Where things live:

| Path                                               | What                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------- |
| [src/content.config.ts](src/content.config.ts)     | The shape of a recipe and an ingredient                             |
| [public/admin/config.yml](public/admin/config.yml) | The admin form for the same files; keep the two in step             |
| [src/lib/amounts.ts](src/lib/amounts.ts)           | Unit conversion and formatting, shared by the build and the browser |
| [src/pages](src/pages)                             | The start page, the recipe page, the 404 page and the sitemap       |
| [worker/index.ts](worker/index.ts)                 | Redirects `/` to `/en/` or `/sv/`; everything else is a static file |

## Deployment

The site runs on Cloudflare Workers with static assets ([wrangler.jsonc](wrangler.jsonc)).

1. In the Cloudflare dashboard, create a Worker from this repository (Workers & Pages → Create → Import a repository).
2. Build command `bun run build`, deploy command `bunx wrangler deploy`. The build uses the Bun version pinned in `packageManager` in [package.json](package.json).
3. Optional: add the build variables `PUBLIC_POSTHOG_KEY` and `PUBLIC_POSTHOG_HOST` to enable PostHog. Without them no analytics code is shipped.
4. Add `cooking.fralle.net` as a custom domain on the Worker.

## Admin sign-in

The admin needs permission to commit to this repository. There are two ways to give it that:

- **Access token (no setup).** On the sign-in screen choose "Sign In with Token" and paste a GitHub [fine-grained token](https://github.com/settings/personal-access-tokens/new) that has access to this repository only, with _Contents: Read and write_. The token is stored in that browser.
- **"Sign In with GitHub" button.** Goes through the [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) Worker set in `backend.base_url` in [public/admin/config.yml](public/admin/config.yml). It uses a GitHub OAuth App whose callback URL is that Worker's `/callback`, with `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (as a secret) and `ALLOWED_DOMAINS` set on the Worker.

Only GitHub accounts with write access to the repository can sign in either way.
