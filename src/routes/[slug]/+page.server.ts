import { redirect, error, type ServerLoad } from '@sveltejs/kit';
import { api, client } from '$lib/server/convex';

export const load: ServerLoad = async ({ params, request, getClientAddress, platform }) => {
	const shortId = params.slug;
	if (!shortId) {
		throw error(404, 'Not found');
	}

	const link = await client.query(api.links.findByShortId, { shortId });
	if (!link) {
		throw error(404, 'Not found');
	}

	if (link.archived === true) {
		throw error(410, 'Gone');
	}

	const rawIp = getClientAddress();
	const userAgent = request.headers.get('user-agent') ?? undefined;

	const logClick = (async () => {
		try {
			await client.mutation(api.redirects.create, {
				shortId: link.shortId,
				ip: rawIp,
				userAgent
			});
		} catch {
			// ignore
		}
	})();

	// Keep the Worker alive until the click is recorded. `platform` is undefined in `bun run dev`.
	platform?.ctx.waitUntil(logClick);

	throw redirect(302, link.url);
};
