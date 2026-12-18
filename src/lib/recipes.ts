import { getCollection } from "astro:content";
import type { ImageMetadata } from "astro";
import { type Kind, type Locale, toBase } from "./amounts";

const images = import.meta.glob<ImageMetadata>(
	"/src/content/recipes/images/*.{avif,gif,jpeg,jpg,png,webp}",
	{ eager: true, import: "default" },
);

export interface Ingredient {
	/** Amount in grams, millilitres or pieces for the default servings. */
	base?: number;
	kind?: Kind;
	label: string;
	/** Used instead of `label` when a count is more than one. */
	plural?: string;
}

export interface Recipe {
	color: string;
	groups: { items: Ingredient[]; name?: string }[];
	image: ImageMetadata;
	name: string;
	servings: number;
	slug: string;
	steps: string[];
	time?: number;
}

/** All recipes in one language, newest first. */
export async function getRecipes(locale: Locale): Promise<Recipe[]> {
	const [recipes, ingredients] = await Promise.all([
		getCollection("recipes"),
		getCollection("ingredients"),
	]);
	const ingredientById = new Map(ingredients.map((i) => [i.id, i.data]));

	return recipes
		.toSorted((a, b) => b.data.created.getTime() - a.data.created.getTime())
		.map(({ data, id }) => {
			// Match on the file name so it does not matter how the path was written.
			const fileName = data.image.split("/").pop();
			const image = images[`/src/content/recipes/images/${fileName}`];
			if (!image)
				throw new Error(
					`Recipe "${id}": image "${data.image}" was not found in src/content/recipes/images`,
				);

			return {
				color: data.color,
				groups: data.groups.map((group) => ({
					items: group.items.map((item) => {
						const ingredient = ingredientById.get(item.ingredient);
						if (!ingredient)
							throw new Error(
								`Recipe "${id}": unknown ingredient "${item.ingredient}" (no such file in src/content/ingredients)`,
							);
						const [base, kind] = item.amount
							? toBase(item.amount, item.unit)
							: [];
						return {
							base,
							kind,
							label: ingredient[locale],
							plural: ingredient[`${locale}_plural`],
						};
					}),
					name: group[`name_${locale}`],
				})),
				image,
				name: data[`name_${locale}`],
				servings: data.servings,
				slug: id,
				steps: data.steps.map((step) => step[locale]),
				time: data.time,
			};
		});
}

/**
 * Widths to generate for an image shown at `cssWidth`: 1x to 3x screens, never
 * larger than the source. The list page and the recipe page share candidates,
 * so the browser already has the file when you open a recipe.
 */
export const imageWidths = (image: ImageMetadata, cssWidth: number) => {
	const candidates = [192, 256, 384, 512, 768].filter(
		(width) => width >= cssWidth && width <= image.width,
	);
	return candidates.length ? candidates : [Math.min(image.width, cssWidth)];
};
