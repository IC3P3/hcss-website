import { db } from '#lib/server/db.ts';
import { Media } from '#lib/server/models/Media.ts';
import { PageContent } from '#lib/server/models/PageContent.ts';
import { asc, eq, gt, like } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import {
	FRONT_PAGE_MEDIA,
	HERO_IMAGE,
	OFFERINGS
} from '#lib/server/utils/pagecontent_constants.ts';
import { mediaUrl } from '#lib/server/utils/media.ts';
import { Event } from '#lib/server/models/Event.ts';

export const load: PageServerLoad = async () => {
	const [heroImgResult] = await db
		.select({
			path: Media.path,
			description: Media.description
		})
		.from(PageContent)
		.leftJoin(Media, eq(Media.id, PageContent.mediaId))
		.where(eq(PageContent.tag, HERO_IMAGE));
	const heroImg = heroImgResult
		? {
				...heroImgResult,
				path: mediaUrl(heroImgResult.path)
			}
		: null;

	const MAX_NUMBER_EVENTS = 4;
	const events = await db
		.select({
			id: Event.id,
			title: Event.title,
			shortDescription: Event.shortDescription,
			time: Event.time,
			address: Event.address
		})
		.from(Event)
		.where(gt(Event.time, Date.now()))
		.orderBy(asc(Event.time))
		.limit(MAX_NUMBER_EVENTS);

	const mediaResults = await db
		.select({
			id: PageContent.id,
			title: Media.title,
			description: Media.description,
			path: Media.path
		})
		.from(PageContent)
		.leftJoin(Media, eq(Media.id, PageContent.mediaId))
		.where(eq(PageContent.tag, FRONT_PAGE_MEDIA));

	const media = mediaResults.map((item) => ({
		...item,
		path: mediaUrl(item.path)
	}));

	const offeringResults = await db
		.select({
			id: PageContent.id,
			path: Media.path
		})
		.from(PageContent)
		.leftJoin(Media, eq(Media.id, PageContent.mediaId))
		.where(like(PageContent.tag, `${OFFERINGS}%`))
		.orderBy(asc(PageContent.tag));

	const offeringImages = offeringResults.map((item) => ({
		...item,
		path: mediaUrl(item.path)
	}));

	return { heroImg, events, media, offeringImages };
};
