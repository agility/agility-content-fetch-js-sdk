// 2.0.15: `throwOnError` (opt-in) and `fields` on getContentList.
// These tests replace global fetch, so they make no network calls.
//
// AGILITY_FETCH_DIST points the "unchanged by default" suite at another build (for example
// master's dist), to show the default behaviour and the URLs are the same as before.
const dist = process.env.AGILITY_FETCH_DIST || '../dist/node';
const agilityFetch = require(dist);
// AGILITY_FETCH_RUN_ALL=1 runs every suite against that build too (to see them fail before the fix)
const onlyBaseline = !!process.env.AGILITY_FETCH_DIST && !process.env.AGILITY_FETCH_RUN_ALL;

type Fake = { status?: number; body?: string; throws?: Error };

const realFetch = global.fetch;
let urls: string[] = [];
let next: Fake[] = [];

beforeEach(() => {
    urls = [];
    next = [];
    global.fetch = jest.fn(async (url: any) => {
        urls.push(String(url));
        const f = next.shift() || { status: 200, body: '{"ok":true}' };
        if (f.throws) throw f.throws;
        return new Response(f.body ?? '', { status: f.status ?? 200, headers: { 'content-type': 'application/json' } });
    }) as any;
});

afterEach(() => {
    global.fetch = realFetch;
});

const api = (extra: any = {}) => agilityFetch.getApi({ guid: 'some-guid-u', apiKey: 'some-access-token', logLevel: 'silent', ...extra });

// every call shape callers use today, so the URLs can be compared with the previous build
const listCalls: any[] = [
    { referenceName: 'posts', locale: 'en-us' },
    { referenceName: 'Posts', locale: 'en-us', take: 50, skip: 100, sort: 'properties.modified', direction: 'desc' },
    { referenceName: 'posts', languageCode: 'fr-ca', contentLinkDepth: 0, expandAllContentLinks: true },
    { referenceName: 'posts', locale: 'en-us', filters: [{ property: 'fields.title', operator: 'eq', value: '"A"' }, { property: 'fields.x', operator: 'like', value: '"b c"' }], filtersLogicOperator: 'OR' },
    { referenceName: 'posts', locale: 'en-us', filterString: '(fields.a[eq]"1" AND fields.b[eq]"2") OR fields.c[eq]"3"' },
];

describe('unchanged by default (no throwOnError, no fields):', () => {

    it('a 404 returns undefined', async () => {
        next = [{ status: 404, body: 'not found' }];
        expect(await api().getContentItem({ contentID: 1, locale: 'en-us' })).toBeUndefined();
    });

    it('a 500, a 503, a network error and a non-JSON body all return undefined, as before', async () => {
        next = [
            { status: 500, body: 'boom' },
            { status: 503, body: 'busy' },
            { throws: new TypeError('fetch failed') },
            { status: 200, body: '<html>not json</html>' },
        ];
        const client = api();
        for (let i = 0; i < 4; i++) {
            expect(await client.getContentItem({ contentID: 1, locale: 'en-us' })).toBeUndefined();
        }
    });

    it('a 200 returns the parsed body', async () => {
        next = [{ status: 200, body: '{"contentID":22,"fields":{"title":"A"}}' }];
        expect(await api().getContentItem({ contentID: 22, locale: 'en-us' })).toEqual({ contentID: 22, fields: { title: 'A' } });
    });

    it('list URLs, for every call shape', async () => {
        const client = api();
        for (const call of listCalls) await client.getContentList({ ...call });
        expect(urls).toMatchSnapshot();
    });

    it('sitemap and page URLs', async () => {
        const client = api();
        await client.getSitemapFlat({ channelName: 'website', languageCode: 'en-us' });
        await client.getSitemapNested({ channelName: 'website', languageCode: 'en-us' });
        await client.getPage({ pageID: 2, locale: 'en-us' });
        expect(urls).toMatchSnapshot();
    });
});

(onlyBaseline ? describe.skip : describe)('throwOnError: true', () => {

    it('a 404 still returns undefined', async () => {
        next = [{ status: 404, body: 'not found' }];
        expect(await api({ throwOnError: true }).getContentItem({ contentID: 1, locale: 'en-us' })).toBeUndefined();
    });

    it('a 500 throws a FetchApiError with the status and url', async () => {
        next = [{ status: 500, body: 'boom' }];
        const err = await api({ throwOnError: true }).getPage({ pageID: 2, locale: 'en-us' }).catch((e: any) => e);
        expect(err).toBeInstanceOf(agilityFetch.FetchApiError);
        expect(err.name).toBe('FetchApiError');
        expect(err.status).toBe(500);
        expect(err.url).toBe('https://api.aglty.io/v3/some-guid-u/fetch/en-us/page/2?contentLinkDepth=2&expandAllContentLinks=true');
    });

    it('a 401, 429 and 503 throw too (only 404 means "not found")', async () => {
        for (const status of [401, 429, 503]) {
            next = [{ status, body: '' }];
            await expect(api({ throwOnError: true }).getSitemapFlat({ channelName: 'website', languageCode: 'en-us' })).rejects.toMatchObject({ status });
        }
    });

    it('a network error throws, with no status and the original error as cause', async () => {
        const cause = new TypeError('fetch failed');
        next = [{ throws: cause }];
        const err = await api({ throwOnError: true }).getContentItem({ contentID: 1, locale: 'en-us' }).catch((e: any) => e);
        expect(err).toBeInstanceOf(agilityFetch.FetchApiError);
        expect(err.status).toBeUndefined();
        expect(err.cause).toBe(cause);
    });

    it('a 200 with a body that is not JSON throws', async () => {
        next = [{ status: 200, body: '<html>login</html>' }];
        await expect(api({ throwOnError: true }).getContentItem({ contentID: 1, locale: 'en-us' })).rejects.toBeInstanceOf(agilityFetch.FetchApiError);
    });

    it('a 200 returns the same data as without it', async () => {
        next = [{ status: 200, body: '{"a":1}' }, { status: 200, body: '{"a":1}' }];
        const a = await api({ throwOnError: true }).getContentItem({ contentID: 1, locale: 'en-us' });
        const b = await api().getContentItem({ contentID: 1, locale: 'en-us' });
        expect(a).toEqual(b);
    });

    it('false behaves exactly like unset', async () => {
        next = [{ status: 500, body: 'boom' }];
        expect(await api({ throwOnError: false }).getContentItem({ contentID: 1, locale: 'en-us' })).toBeUndefined();
    });
});

(onlyBaseline ? describe.skip : describe)('fields on getContentList', () => {

    it('is added to the list URL, encoded, and nothing else changes', async () => {
        const client = api();
        for (const call of listCalls) {
            await client.getContentList({ ...call });
            await client.getContentList({ ...call, fields: 'fields.title,fields.uRL' });
        }
        for (let i = 0; i < urls.length; i += 2) {
            expect(urls[i + 1]).toBe(`${urls[i]}fields=fields.title%2Cfields.uRL&`);
        }
    });

    it('an empty string or null sends nothing', async () => {
        const client = api();
        await client.getContentList({ referenceName: 'posts', locale: 'en-us' });
        await client.getContentList({ referenceName: 'posts', locale: 'en-us', fields: '' });
        await client.getContentList({ referenceName: 'posts', locale: 'en-us', fields: null });
        expect(new Set(urls).size).toBe(1);
    });

    it('a value that is not a string throws a TypeError, with or without filters', async () => {
        await expect(api().getContentList({ referenceName: 'posts', locale: 'en-us', fields: ['fields.title'] })).rejects.toThrow(/comma separated string/);
        await expect(api().getContentList({ referenceName: 'posts', locale: 'en-us', filters: [{ property: 'fields.a', operator: 'eq', value: '1' }], fields: 5 })).rejects.toThrow(/comma separated string/);
        expect(urls).toHaveLength(0);
    });
});
