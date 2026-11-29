import { componentDataByCssVariable } from "virtual:astro:assets/fonts/internal";

/**
 * Every @font-face rule Astro generated for the fonts in astro.config.mjs.
 * <Font> would inline this into each page (about 190 KB, mostly Noto Sans JP
 * unicode-range slices); instead it is served once as /fonts.css, which the
 * browser caches across pages.
 */
export const FONT_CSS = Array.from(componentDataByCssVariable.values())
	.map((data) => data.css)
	.join("\n");

/** Short content hash, used as a cache-busting query on /fonts.css. */
export const FONT_CSS_VERSION = (() => {
	let hash = 0x811c9dc5;
	for (let i = 0; i < FONT_CSS.length; i++) {
		hash ^= FONT_CSS.charCodeAt(i);
		hash = Math.imul(hash, 0x01000193);
	}
	return (hash >>> 0).toString(36);
})();

/** Preload links for the small Latin faces used above the fold. */
export function fontPreloads(cssVariables: string[]) {
	return cssVariables.flatMap((cssVariable) =>
		(componentDataByCssVariable.get(cssVariable)?.preloads ?? []).filter(
			(preload) => !preload.subset || preload.subset === "latin",
		),
	);
}
