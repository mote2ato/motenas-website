import type { APIRoute } from "astro";
import { FONT_CSS } from "../lib/font-css";

// Built once into a static file; public/_headers marks it immutable and the
// layout links it with a content-hash query, so a font change busts caches.
export const prerender = true;

export const GET: APIRoute = () =>
	new Response(FONT_CSS, { headers: { "Content-Type": "text/css; charset=utf-8" } });
