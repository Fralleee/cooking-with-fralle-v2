import type { Locale } from "./amounts";

export const locales = ["en", "sv"] as const satisfies readonly Locale[];
export const defaultLocale: Locale = "en";

export const siteName = "Cooking with Fralle";

export const ui = {
	en: {
		back: "Back to recipes",
		changeLanguage: "Change language",
		description:
			"Chop It Like It’s Hot! Sizzling recipes from the kitchen of Fralle.",
		hour: ["hour", "hours"],
		language: "English",
		minute: ["minute", "minutes"],
		servings: "servings",
		servingsLess: "Decrease servings",
		servingsMore: "Increase servings",
	},
	sv: {
		back: "Tillbaka till recepten",
		changeLanguage: "Byt språk",
		description: "Chop It Like It’s Hot! Fräsande recept från Fralles kök.",
		hour: ["timme", "timmar"],
		language: "Svenska",
		minute: ["minut", "minuter"],
		servings: "portioner",
		servingsLess: "Minska antalet portioner",
		servingsMore: "Öka antalet portioner",
	},
} as const satisfies Record<Locale, unknown>;

/** 140 -> "2 hours 20 minutes" */
export const formatDuration = (minutes: number, locale: Locale): string => {
	const t = ui[locale];
	const part = (count: number, [one, many]: readonly [string, string]) => {
		if (count === 0) return "";
		return `${count} ${count > 1 ? many : one}`;
	};
	return [part(Math.floor(minutes / 60), t.hour), part(minutes % 60, t.minute)]
		.filter(Boolean)
		.join(" ");
};
