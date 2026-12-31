export const TALK_SORT_KEYS = ['rating', 'newest', 'oldest', 'event', 'title'] as const;
export type TalkSortKey = typeof TALK_SORT_KEYS[number];
export const DEFAULT_TALK_SORT: TalkSortKey = 'rating';

export interface TalkSortFields {
  rating: number;
  date: number;
  title: string;
  event: string;
  eventSlug: string;
  tags: string[];
}

export interface TalkQuery {
  sort: TalkSortKey;
  event: string;
  tag: string;
  min: number;
}

const byTitle = (a: TalkSortFields, b: TalkSortFields) => a.title.localeCompare(b.title);
const newestFirst = (a: TalkSortFields, b: TalkSortFields) => b.date - a.date || byTitle(a, b);

export function compareTalks(key: TalkSortKey, a: TalkSortFields, b: TalkSortFields): number {
  switch (key) {
    case 'rating': return b.rating - a.rating || newestFirst(a, b);
    case 'newest': return newestFirst(a, b);
    case 'oldest': return a.date - b.date || byTitle(a, b);
    case 'title': return byTitle(a, b) || newestFirst(a, b);
    case 'event':
      if (!a.event !== !b.event) return a.event ? -1 : 1;
      return a.event.localeCompare(b.event) || newestFirst(a, b);
  }
}

export function matchesTalkQuery(talk: TalkSortFields, query: TalkQuery): boolean {
  return (!query.event || talk.eventSlug === query.event)
    && (!query.tag || talk.tags.includes(query.tag))
    && talk.rating >= query.min;
}

export function parseTalkQuery(search: string): TalkQuery {
  const params = new URLSearchParams(search);
  const sort = params.get('sort') as TalkSortKey | null;
  const min = Number(params.get('min'));
  return {
    sort: sort && TALK_SORT_KEYS.includes(sort) ? sort : DEFAULT_TALK_SORT,
    event: params.get('event') ?? '',
    tag: params.get('tag') ?? '',
    min: Number.isFinite(min) && min >= 1 && min <= 5 ? min : 0,
  };
}

export function talkQueryString(query: TalkQuery): string {
  const params = new URLSearchParams();
  if (query.sort !== DEFAULT_TALK_SORT) params.set('sort', query.sort);
  if (query.event) params.set('event', query.event);
  if (query.tag) params.set('tag', query.tag);
  if (query.min) params.set('min', String(query.min));
  const text = params.toString();
  return text ? `?${text}` : '';
}
