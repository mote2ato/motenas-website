/**
 * Canonical-host redirects, run in the Worker before EmDash sees the request.
 *
 * - http://motenas.co.jp/*       → https://motenas.co.jp/*
 * - http(s)://www.motenas.co.jp/* → https://motenas.co.jp/*  (one hop)
 *
 * GET and HEAD get 301; other methods get 308 so the body and method survive.
 * The scheme is read from the URL and from Cloudflare's cf-visitor header,
 * so it works even when Cloudflare's "Always Use HTTPS" is off.
 */
export const CANONICAL_HOST = "motenas.co.jp";
const WWW_HOST = `www.${CANONICAL_HOST}`;

function visitorScheme(request: Request, url: URL): string {
	let scheme = url.protocol.replace(":", "");
	const visitor = request.headers.get("cf-visitor");
	if (visitor) {
		try {
			const parsed = JSON.parse(visitor) as { scheme?: string };
			if (parsed.scheme) scheme = parsed.scheme;
		} catch {
			// A malformed header falls back to the URL's scheme.
		}
	}
	return scheme;
}

export function canonicalRedirect(request: Request): Response | null {
	const url = new URL(request.url);
	if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return null;

	const isWww = url.hostname === WWW_HOST;
	const isHttp = visitorScheme(request, url) === "http";
	if (!isWww && !isHttp) return null;

	url.protocol = "https:";
	if (isWww) url.hostname = CANONICAL_HOST;
	url.port = "";
	const status = request.method === "GET" || request.method === "HEAD" ? 301 : 308;
	return Response.redirect(url.toString(), status);
}
