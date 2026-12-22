import * as agilityFetch from '../dist/node';

// The `source` setting: validated in getApi, sent as the Agility-Source request header.
// These tests replace global fetch, so they make no network calls.
describe('source:', function () {

    const realFetch = global.fetch;
    let sentHeaders: Record<string, string>[] = [];

    beforeEach(() => {
        sentHeaders = [];
        global.fetch = jest.fn(async (_url: any, init: any) => {
            sentHeaders.push({ ...init.headers });
            return new Response(JSON.stringify({ contentID: 22 }), { status: 200, headers: { 'content-type': 'application/json' } });
        }) as any;
    });

    afterEach(() => {
        global.fetch = realFetch;
    });

    const api = (extra: any = {}) => agilityFetch.getApi({ guid: 'some-guid-u', apiKey: 'some-access-token', logLevel: 'silent', ...extra });

    it('sends Agility-Source when source is set', async () => {
        await api({ source: 'prod-website' }).getContentItem({ contentID: 22, locale: 'en-us' });
        expect(sentHeaders[0]['Agility-Source']).toBe('prod-website');
        expect(sentHeaders[0]['APIKey']).toBe('some-access-token');
    });

    it('sends no Agility-Source header when source is not set or empty', async () => {
        await api().getContentItem({ contentID: 22, locale: 'en-us' });
        await api({ source: '' }).getContentItem({ contentID: 22, locale: 'en-us' });
        await api({ source: null }).getContentItem({ contentID: 22, locale: 'en-us' });
        for (const headers of sentHeaders) {
            expect(Object.keys(headers).map(k => k.toLowerCase())).not.toContain('agility-source');
        }
    });

    it('sends it on every method, list and page included', async () => {
        const client = api({ source: 'build:nightly/v2' });
        await client.getContentList({ referenceName: 'posts', locale: 'en-us' });
        await client.getPage({ pageID: 1, locale: 'en-us' });
        await client.getSitemapFlat({ channelName: 'website', languageCode: 'en-us' });
        expect(sentHeaders).toHaveLength(3);
        for (const headers of sentHeaders) expect(headers['Agility-Source']).toBe('build:nightly/v2');
    });

    it('wins over an Agility-Source passed in headers, whatever its case', async () => {
        await api({ source: 'prod-website', headers: { 'agility-source': 'other', 'X-Custom': '1' } }).getContentItem({ contentID: 22, locale: 'en-us' });
        const keys = Object.keys(sentHeaders[0]).filter(k => k.toLowerCase() === 'agility-source');
        expect(keys).toEqual(['Agility-Source']);
        expect(sentHeaders[0]['Agility-Source']).toBe('prod-website');
        expect(sentHeaders[0]['X-Custom']).toBe('1');
    });

    it('leaves a header passed in headers alone when source is not set', async () => {
        await api({ headers: { 'Agility-Source': 'from-headers' } }).getContentItem({ contentID: 22, locale: 'en-us' });
        expect(sentHeaders[0]['Agility-Source']).toBe('from-headers');
    });

    it('accepts 64 characters of the allowed set', () => {
        const value = 'Ab0 _.:/-'.repeat(8).slice(0, 64);
        expect(value).toHaveLength(64);
        expect(api({ source: value }).config.source).toBe(value);
    });

    it.each([
        ['too long', 'a'.repeat(65)],
        ['quote', 'prod"site'],
        ['angle brackets', '<script>'],
        ['newline', 'prod\nsite'],
        ['non-ASCII', 'prodé'],
        ['comma', 'a,b'],
        ['not a string', 42],
    ])('throws a TypeError for an invalid source (%s)', (_name, value) => {
        expect(() => api({ source: value })).toThrow('When specifying a source');
    });
});
