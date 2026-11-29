// Astro's internal fonts module: the same data <Font> renders inline.
declare module "virtual:astro:assets/fonts/internal" {
	export const componentDataByCssVariable: Map<
		string,
		{
			css: string;
			preloads: Array<{ url: string; type: string; weight?: string; style?: string; subset?: string }>;
		}
	>;
}
