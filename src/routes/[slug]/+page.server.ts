import { redirect, error, type ServerLoad } from '@sveltejs/kit';
import { api, client } from '$lib/server/convex';

const LINK_CACHE_SECONDS = 60;

type CachedLink = { shortId: string; url: string; archived: boolean };

export const load: ServerLoad = async ({ params, request, getClientAddress, platform }) => {
	const shortId = params.slug;
	if (!shortId) {
		throw error(404, 'Not found');
	}

	const cache = platform?.caches.default;
	const cacheKey = `https://link-cache.internal/${encodeURIComponent(shortId)}`;

	let link: CachedLink | null = null;
	const hit = await cache?.match(cacheKey);
	if (hit) {
		link = (await hit.json()) as CachedLink;
	} else {
		const found = await client.query(api.links.findByShortId, { shortId });
		if (found) {
			link = { shortId: found.shortId, url: found.url, archived: found.archived === true };
			if (platform && cache) {
				const entry = new Response(JSON.stringify(link), {
					headers: { 'cache-control': `public, max-age=${LINK_CACHE_SECONDS}` }
				});
				// @ts-expect-error DOM Response vs workers-types Response
				platform.ctx.waitUntil(cache.put(cacheKey, entry));
			}
		}
	}

	if (!link) {
		throw error(404, 'Not found');
	}

	if (link.archived) {
		throw error(410, 'Gone');
	}

	const rawIp = getClientAddress();
	const userAgent = request.headers.get('user-agent') ?? undefined;

	const logClick = (async () => {
		try {
			await client.mutation(
				api.redirects.create,
				{ shortId: link.shortId, ip: rawIp, userAgent },
				{ skipQueue: true }
			);
		} catch {
			// ignore
		}
	})();

	// Keep the Worker alive until the click is recorded.
	platform?.ctx.waitUntil(logClick);

	throw redirect(302, link.url);
};
