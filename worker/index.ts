// The only server-side code on the site. Cloudflare serves every file in
// dist/ directly; this Worker runs first for "/" (see run_worker_first in
// wrangler.jsonc) and redirects to the visitor's language. Cloudflare also
// hands it requests that match no file: those go back to the assets, which
// answer with the 404 page.

interface Env {
	ASSETS: { fetch(request: Request): Promise<Response> };
}

const locales = new Set(["en", "sv"]);
const defaultLocale = "en";

export function pickLocale(request: Request): string {
	// A language chosen with the flag menu wins over the browser setting.
	const cookie = /(?:^|;\s*)locale=(\w+)/.exec(
		request.headers.get("cookie") ?? "",
	)?.[1];
	if (cookie && locales.has(cookie)) return cookie;

	const accepted = (request.headers.get("accept-language") ?? "")
		.split(",")
		.map((part) => {
			const [tag = "", quality = "q=1"] = part.trim().split(";");
			return {
				language: tag.split("-")[0]?.toLowerCase() ?? "",
				quality: Number(quality.replace("q=", "")) || 0,
			};
		})
		// q=0 means "not this language".
		.filter(({ quality }) => quality > 0)
		.sort((a, b) => b.quality - a.quality);

	return (
		accepted.find(({ language }) => locales.has(language))?.language ??
		defaultLocale
	);
}

export default {
	fetch(request: Request, env: Env): Response | Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname !== "/") return env.ASSETS.fetch(request);
		url.pathname = `/${pickLocale(request)}/`;
		return new Response(null, {
			headers: {
				"cache-control": "private, no-store",
				location: url.href,
				vary: "accept-language, cookie",
			},
			status: 302,
		});
	},
};
