import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// The admin UI (public/admin/config.yml) edits these same files, so the two
// definitions have to be kept in step.

/** The CMS may write "" or null for an optional field that was left empty. */
const optional = <T extends z.ZodType>(schema: T) =>
	z.preprocess(
		(value) => (value === "" || value === null ? undefined : value),
		schema.optional(),
	);

const ingredients = defineCollection({
	loader: glob({ base: "./src/content/ingredients", pattern: "*.yaml" }),
	schema: z.object({
		en: z.string(),
		en_plural: optional(z.string()),
		sv: z.string(),
		sv_plural: optional(z.string()),
	}),
});

const recipes = defineCollection({
	loader: glob({ base: "./src/content/recipes", pattern: "*.yaml" }),
	schema: z.object({
		color: z.string(),
		created: z.coerce.date(),
		groups: z
			.array(
				z.object({
					items: z
						.array(
							z.object({
								amount: optional(z.number().nonnegative()),
								/** File name (without extension) in src/content/ingredients. */
								ingredient: z.string(),
								/** Leave out for a count, e.g. "2 eggs". */
								unit: optional(
									z.enum(["g", "kg", "ml", "cl", "dl", "l", "tsp", "tbsp"]),
								),
							}),
						)
						.min(1),
					/** Only shown when the recipe has more than one group. */
					name_en: optional(z.string()),
					name_sv: optional(z.string()),
				}),
			)
			.min(1),
		/** Path relative to src/content/recipes, e.g. "images/bun.webp". */
		image: z.string(),
		name_en: z.string(),
		name_sv: z.string(),
		servings: z.number().int().positive(),
		steps: z.array(z.object({ en: z.string(), sv: z.string() })).min(1),
		/** Total time in minutes. */
		time: optional(z.number().int().positive()),
	}),
});

export const collections = { ingredients, recipes };
