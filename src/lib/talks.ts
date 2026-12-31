import type { CollectionEntry } from 'astro:content';
import { eventMeta, EVENTS_BY_SLUG } from './events';
import { compareTalks, DEFAULT_TALK_SORT, type TalkSortFields } from './talk-sort';

export type Talk = CollectionEntry<'talks'>;
export type StarPart = 'full' | 'half' | 'empty';

export function talkSlug(talk: Talk): string {
  return talk.id.split('/').pop() ?? talk.id;
}

/** Fail the build on unknown events, misplaced files, or repeated slugs. */
export function validateTalks(talks: Talk[]): void {
  const seen = new Set<string>();
  for (const talk of talks) {
    const { event, date } = talk.data;
    if (event && !EVENTS_BY_SLUG.has(event)) {
      throw new Error(`Talk "${talk.id}" references unknown event "${event}".`);
    }
    const slug = talkSlug(talk);
    const expectedId = `${date.getUTCFullYear()}/${slug}`;
    if (talk.id !== expectedId) {
      throw new Error(`Talk "${talk.id}" must be stored at "src/content/talks/${expectedId}.md".`);
    }
    if (seen.has(slug)) {
      throw new Error(`More than one talk uses the slug "${slug}".`);
    }
    seen.add(slug);
  }
}

export function talkSortFields(talk: Talk): TalkSortFields {
  return {
    rating: talk.data.rating,
    date: talk.data.date.getTime(),
    title: talk.data.title,
    event: talk.data.event ? eventMeta(talk.data.event).name : '',
    eventSlug: talk.data.event ?? '',
    tags: talk.data.tags,
  };
}

/** Published talks in the default order: highest rated first, then newest. */
export function publishedTalks(talks: Talk[]): Talk[] {
  validateTalks(talks);
  return talks
    .filter(talk => !talk.data.draft)
    .sort((a, b) => compareTalks(DEFAULT_TALK_SORT, talkSortFields(a), talkSortFields(b)));
}

export function talksForEvent(talks: Talk[], event: string): Talk[] {
  return talks.filter(talk => talk.data.event === event);
}

export function starParts(rating: number): StarPart[] {
  return [1, 2, 3, 4, 5].map(star =>
    rating >= star ? 'full' : rating >= star - 0.5 ? 'half' : 'empty'
  );
}
