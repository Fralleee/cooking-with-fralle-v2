import assert from "node:assert/strict";
import { test } from "node:test";
import worker, { pickLocale } from "./index.ts";

const request = (headers: Record<string, string>) =>
	new Request("https://cooking.fralle.net/", { headers });

test("follows the browser language", () => {
	assert.equal(
		pickLocale(request({ "accept-language": "sv-SE,sv;q=0.9" })),
		"sv",
	);
	assert.equal(
		pickLocale(request({ "accept-language": "en-GB,en;q=0.9" })),
		"en",
	);
	assert.equal(
		pickLocale(request({ "accept-language": "de;q=0.9,sv;q=0.8,en;q=0.7" })),
		"sv",
	);
	assert.equal(
		pickLocale(request({ "accept-language": "en;q=0.5,sv;q=0.8" })),
		"sv",
	);
});

test("falls back to English", () => {
	assert.equal(pickLocale(request({})), "en");
	assert.equal(
		pickLocale(request({ "accept-language": "de-DE,fr;q=0.8" })),
		"en",
	);
});

test("skips languages marked q=0", () => {
	assert.equal(
		pickLocale(request({ "accept-language": "de;q=1,sv;q=0" })),
		"en",
	);
});

test("a chosen language wins over the browser language", () => {
	const headers = { "accept-language": "sv-SE", cookie: "a=b; locale=en" };
	assert.equal(pickLocale(request(headers)), "en");
	assert.equal(
		pickLocale(request({ "accept-language": "sv", cookie: "locale=xx" })),
		"sv",
	);
});

const env = {
	ASSETS: {
		fetch: async () => new Response("not found", { status: 404 }),
	},
};

test("redirects the start page", async () => {
	const response = await worker.fetch(
		request({ "accept-language": "sv" }),
		env,
	);
	assert.equal(response.status, 302);
	assert.equal(
		response.headers.get("location"),
		"https://cooking.fralle.net/sv/",
	);
});

test("leaves other paths to the assets (and their 404 page)", async () => {
	const response = await worker.fetch(
		new Request("https://cooking.fralle.net/en/no-such-recipe/"),
		env,
	);
	assert.equal(response.status, 404);
});
