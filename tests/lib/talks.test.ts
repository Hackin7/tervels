import { describe, expect, it } from 'vitest';
import { publishedTalks, starParts, talkSlug, validateTalks, type Talk } from '../../src/lib/talks';
import {
  compareTalks,
  matchesTalkQuery,
  parseTalkQuery,
  talkQueryString,
  type TalkSortFields,
} from '../../src/lib/talk-sort';

function fakeTalk(slug: string, date: string, rating: number, extra: Partial<Talk['data']> = {}): Talk {
  return {
    id: `${date.slice(0, 4)}/${slug}`,
    collection: 'talks',
    body: '',
    data: { title: slug, speakers: [], date: new Date(date), rating, tags: [], draft: false, ...extra },
  } as unknown as Talk;
}

function fields(title: string, rating: number, date: string, event = '', tags: string[] = []): TalkSortFields {
  return { title, rating, date: new Date(date).getTime(), event, eventSlug: event.toLowerCase(), tags };
}

describe('talks', () => {
  it('drops drafts and orders by rating, then newest', () => {
    const top = fakeTalk('top', '2026-01-01', 5);
    const newer = fakeTalk('newer', '2026-06-01', 3);
    const older = fakeTalk('older', '2025-06-01', 3);
    const draft = fakeTalk('draft', '2026-07-01', 5, { draft: true });
    expect(publishedTalks([older, draft, newer, top]).map(talkSlug)).toEqual(['top', 'newer', 'older']);
  });

  it('rejects an unknown event', () => {
    expect(() => validateTalks([fakeTalk('a', '2026-01-01', 3, { event: 'unlisted-event-2026' })]))
      .toThrow(/unknown event/);
  });

  it('requires the file to sit in the folder for its year', () => {
    const talk = fakeTalk('a', '2026-01-01', 3);
    talk.id = '2025/a';
    expect(() => validateTalks([talk])).toThrow(/src\/content\/talks\/2026\/a\.md/);
  });

  it('rejects repeated slugs across years', () => {
    expect(() => validateTalks([fakeTalk('a', '2025-01-01', 3), fakeTalk('a', '2026-01-01', 4)]))
      .toThrow(/More than one talk/);
  });

  it('renders half stars', () => {
    expect(starParts(3.5)).toEqual(['full', 'full', 'full', 'half', 'empty']);
    expect(starParts(1)).toEqual(['full', 'empty', 'empty', 'empty', 'empty']);
  });
});

describe('talk sorting and filtering', () => {
  const a = fields('Alpha', 4, '2026-03-01', 'DEF CON');
  const b = fields('Beta', 4, '2026-05-01');
  const c = fields('Gamma', 2, '2025-01-01', 'Balelec', ['xmpp']);
  const sort = (key: Parameters<typeof compareTalks>[0]) =>
    [a, b, c].sort((x, y) => compareTalks(key, x, y)).map(talk => talk.title);

  it('sorts by each key', () => {
    expect(sort('rating')).toEqual(['Beta', 'Alpha', 'Gamma']);
    expect(sort('newest')).toEqual(['Beta', 'Alpha', 'Gamma']);
    expect(sort('oldest')).toEqual(['Gamma', 'Alpha', 'Beta']);
    expect(sort('title')).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(sort('event')).toEqual(['Gamma', 'Alpha', 'Beta']);
  });

  it('filters by event, tag and minimum rating', () => {
    const query = { sort: 'rating' as const, event: '', tag: '', min: 0 };
    expect(matchesTalkQuery(c, { ...query, tag: 'xmpp' })).toBe(true);
    expect(matchesTalkQuery(a, { ...query, tag: 'xmpp' })).toBe(false);
    expect(matchesTalkQuery(a, { ...query, event: 'def con' })).toBe(true);
    expect(matchesTalkQuery(c, { ...query, min: 3 })).toBe(false);
  });

  it('round-trips the URL query and ignores bad values', () => {
    const query = parseTalkQuery('?sort=newest&tag=xmpp&min=4');
    expect(query).toEqual({ sort: 'newest', event: '', tag: 'xmpp', min: 4 });
    expect(talkQueryString(query)).toBe('?sort=newest&tag=xmpp&min=4');
    expect(parseTalkQuery('?sort=bogus&min=9')).toEqual({ sort: 'rating', event: '', tag: '', min: 0 });
    expect(talkQueryString(parseTalkQuery(''))).toBe('');
  });
});
