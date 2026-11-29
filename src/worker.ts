import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";
import { canonicalRedirect } from "./lib/redirect";

export { PluginBridge };

export default {
	...handler,
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		// http → https and www → apex, in a single hop (see lib/redirect.ts).
		const redirect = canonicalRedirect(request);
		if (redirect) return redirect;
		if (!handler.fetch) throw new Error("EmDash handler has no fetch");
		return handler.fetch(request, env, ctx);
	},
	scheduled: createScheduledHandler(),
} satisfies ExportedHandler<Env>;
