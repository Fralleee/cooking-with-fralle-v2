import type { APIRoute } from "astro";
import { defaultLocale, locales } from "@/lib/i18n";
import { getRecipes } from "@/lib/recipes";

export const GET: APIRoute = async ({ site }) => {
	const recipes = await getRecipes(defaultLocale);
	const paths = ["", ...recipes.map((recipe) => `${recipe.slug}/`)];
	const href = (locale: string, path: string) =>
		new URL(`/${locale}/${path}`, site).href;

	// Every page exists in every language: list each one with its alternates.
	const urls = paths.flatMap((path) =>
		locales.map(
			(locale) => `	<url>
		<loc>${href(locale, path)}</loc>
${locales
	.map(
		(alternate) =>
			`		<xhtml:link rel="alternate" hreflang="${alternate}" href="${href(alternate, path)}"/>`,
	)
	.join("\n")}
	</url>`,
		),
	);

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`,
		{ headers: { "content-type": "application/xml; charset=utf-8" } },
	);
};
