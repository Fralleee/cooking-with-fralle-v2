// Shared by the build (initial HTML) and the servings script in the browser,
// so keep it dependency-free and small.

export type Locale = "en" | "sv";
export type Kind = "count" | "drink" | "volume" | "weight";
export type Unit = "cl" | "dl" | "g" | "kg" | "l" | "ml" | "tbsp" | "tsp";

/** Entry unit -> [kind, size in base units (grams or millilitres)]. */
const UNITS: Record<Unit, [Kind, number]> = {
	cl: ["drink", 10],
	dl: ["volume", 100],
	g: ["weight", 1],
	kg: ["weight", 1000],
	l: ["volume", 1000],
	ml: ["volume", 1],
	tbsp: ["volume", 15],
	tsp: ["volume", 5],
};

/** A recipe amount without a unit is a count ("2 eggs"). */
export const toBase = (amount: number, unit?: Unit): [number, Kind] =>
	unit ? [amount * UNITS[unit][1], UNITS[unit][0]] : [amount, "count"];

const SV_LABELS: Record<string, string> = { tbsp: "msk", tsp: "tsk" };

const FRACTIONS: [number, string][] = [
	[1 / 4, "1/4"],
	[1 / 3, "1/3"],
	[1 / 2, "1/2"],
	[2 / 3, "2/3"],
	[3 / 4, "3/4"],
];
const TOLERANCE = 0.02;

/** "1 1/2" when the value is (close to) a kitchen-friendly fraction. */
const mixed = (value: number): string | undefined => {
	const whole = Math.floor(value + TOLERANCE);
	const rest = value - whole;
	if (Math.abs(rest) < TOLERANCE) return whole ? String(whole) : undefined;
	const fraction = FRACTIONS.find(([n]) => Math.abs(rest - n) < TOLERANCE);
	if (!fraction) return undefined;
	return whole ? `${whole} ${fraction[1]}` : fraction[1];
};

const decimal = (value: number, locale: Locale, digits = 1): string => {
	const text = String(Number(value.toFixed(digits)));
	return locale === "sv" ? text.replace(".", ",") : text;
};

const number = (value: number, locale: Locale) =>
	mixed(value) ?? decimal(value, locale);

/**
 * Formats an amount in base units the way you would measure it in a kitchen:
 * 400 ml -> "4 dl", 22.5 ml -> "1 1/2 tbsp", 1250 g -> "1.25 kg".
 */
export const formatAmount = (
	base: number,
	kind: Kind,
	locale: Locale,
): string => {
	const unit = (value: string, label: string) =>
		`${value} ${(locale === "sv" && SV_LABELS[label]) || label}`;

	if (kind === "count") return number(base, locale);

	if (kind === "weight") {
		if (base >= 1000) return unit(decimal(base / 1000, locale, 2), "kg");
		if (base >= 1) return unit(String(Math.round(base)), "g");
		return unit(decimal(base, locale), "g");
	}

	if (kind === "drink")
		return base >= 15
			? unit(number(base / 10, locale), "cl")
			: unit(number(base, locale), "ml");

	if (base >= 1000) return unit(number(base / 1000, locale), "l");
	if (base >= 100 || Math.abs(base - 50) < 1)
		return unit(number(base / 100, locale), "dl");
	if (base >= 15) {
		const spoons = base / 15;
		// Always measurable: fall back to the nearest quarter spoon.
		return unit(
			mixed(spoons) ?? mixed(Math.round(spoons * 4) / 4) ?? "1/4",
			"tbsp",
		);
	}
	const teaspoons = mixed(base / 5);
	if (teaspoons) return unit(teaspoons, "tsp");
	// Small odd amounts: millilitres, which in Swedish kitchens is a "krm".
	return unit(decimal(base, locale), locale === "sv" ? "krm" : "ml");
};
