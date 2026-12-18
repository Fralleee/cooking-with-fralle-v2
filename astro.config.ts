import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField, fontProviders } from "astro/config";

export default defineConfig({
	build: {
		// The whole stylesheet is a few kB: inlining it removes the only
		// render-blocking request.
		inlineStylesheets: "always",
	},
	env: {
		schema: {
			PUBLIC_POSTHOG_HOST: envField.string({
				access: "public",
				context: "client",
				optional: true,
			}),
			PUBLIC_POSTHOG_KEY: envField.string({
				access: "public",
				context: "client",
				optional: true,
			}),
		},
	},
	fonts: [
		{
			cssVariable: "--font-roboto",
			fallbacks: ["sans-serif"],
			name: "Roboto",
			provider: fontProviders.fontsource(),
			styles: ["normal"],
			subsets: ["latin"],
			weights: [400, 700],
		},
		{
			cssVariable: "--font-oleo",
			fallbacks: ["cursive"],
			name: "Oleo Script",
			provider: fontProviders.fontsource(),
			styles: ["normal"],
			subsets: ["latin"],
			weights: [700],
		},
	],
	site: "https://cooking.fralle.net",
	trailingSlash: "always",
	vite: {
		plugins: [tailwindcss()],
	},
});
