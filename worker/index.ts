// The only server-side code on the site. Cloudflare serves every file in
// dist/ directly; this Worker runs for "/" alone (see run_worker_first in
// wrangler.jsonc) and redirects to the visitor's language.

const locales = ["en", "sv"];
const defaultLocale = "en";

export function pickLocale(request: Request): string {
	// A language chosen with the flag menu wins over the browser setting.
	const cookie = /(?:^|;\s*)locale=(\w+)/.exec(
		request.headers.get("cookie") ?? "",
	)?.[1];
	if (cookie && locales.includes(cookie)) return cookie;

	const accepted = (request.headers.get("accept-language") ?? "")
		.split(",")
		.map((part) => {
			const [tag = "", quality = "q=1"] = part.trim().split(";");
			return {
				language: tag.split("-")[0]?.toLowerCase() ?? "",
				quality: Number(quality.replace("q=", "")) || 0,
			};
		})
		.sort((a, b) => b.quality - a.quality);

	return (
		accepted.find(({ language }) => locales.includes(language))?.language ??
		defaultLocale
	);
}

export default {
	fetch(request: Request): Response {
		const url = new URL(request.url);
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
