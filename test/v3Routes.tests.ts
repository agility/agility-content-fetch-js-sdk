import * as agilityFetch from '../dist/node';

// 3.x calls the Fetch API's /v3 routes only. These tests replace global fetch, so they make no network calls.
describe('v3 routes:', () => {
    const realFetch = global.fetch;
    let calls: { url: string; headers: Record<string, string> }[] = [];
    let response: { status: number; body: string };

    beforeEach(() => {
        calls = [];
        response = { status: 200, body: '{"items":[],"ok":true}' };
        global.fetch = jest.fn(async (url: any, init: any) => {
            calls.push({ url: String(url), headers: { ...init.headers } });
            return new Response(response.body, { status: response.status, headers: { 'content-type': 'application/json' } });
        }) as any;
    });
    afterEach(() => { global.fetch = realFetch; });

    const api = (extra: any = {}) => agilityFetch.getApi({ guid: 'some-guid-u', apiKey: 'some-access-token', logLevel: 'silent', ...extra });

    const callEverything = async (client: any) => {
        const locale = 'en-us';
        await client.getContentItem({ contentID: 1, locale });
        await client.getContentList({ referenceName: 'posts', locale });
        await client.getPage({ pageID: 2, locale });
        await client.getPageByPath({ pagePath: '/home', channelName: 'website', locale });
        await client.getSitemapFlat({ channelName: 'website', locale });
        await client.getSitemapNested({ channelName: 'website', locale });
        await client.getGallery({ galleryID: 3 });
        await client.getUrlRedirections({});
        await client.getSyncContent({ syncToken: 0, pageSize: 10, locale });
        await client.getSyncPages({ syncToken: 0, pageSize: 10, locale });
    };

    it.each([
        ['some-guid-u', 'https://api.aglty.io'],
        ['some-guid-c', 'https://api-ca.aglty.io'],
        ['some-guid-e', 'https://api-eu.aglty.io'],
        ['some-guid-a', 'https://api-aus.aglty.io'],
        ['some-guid-d', 'https://api-dev.aglty.io'],
        ['some-guid-us2', 'https://api-usa2.aglty.io'],
        ['some-guid', 'https://some-guid-api.agilitycms.cloud'],
    ])('every method calls /v3 for %s', async (guid, host) => {
        await callEverything(api({ guid }));
        expect(calls.length).toBeGreaterThanOrEqual(10);
        for (const call of calls) expect(call.url.startsWith(`${host}/v3/${guid}/fetch/`)).toBe(true);
    });

    it('calls preview on /v3 too', async () => {
        await api({ isPreview: true }).getContentItem({ contentID: 1, locale: 'en-us' });
        expect(calls[0].url.startsWith('https://api.aglty.io/v3/some-guid-u/preview/en-us/item/1?')).toBe(true);
    });

    it.each([
        ['https://proxy.example.com', 'https://proxy.example.com/v3/some-guid-u'],
        ['https://proxy.example.com/', 'https://proxy.example.com/v3/some-guid-u'],
        ['https://proxy.example.com/agility', 'https://proxy.example.com/agility/v3/some-guid-u'],
        ['https://proxy.example.com/some-guid-u', 'https://proxy.example.com/v3/some-guid-u'],
        ['https://proxy.example.com/SOME-GUID-U/', 'https://proxy.example.com/v3/some-guid-u'],
        ['https://proxy.example.com/v3', 'https://proxy.example.com/v3/some-guid-u'],
        ['https://proxy.example.com/v3/some-guid-u', 'https://proxy.example.com/v3/some-guid-u'],
        ['https://v1.example.com', 'https://v1.example.com/v3/some-guid-u'],
    ])('a custom baseUrl %s calls %s, with the Guid header', async (baseUrl, expected) => {
        await api({ baseUrl }).getContentItem({ contentID: 1, locale: 'en-us' });
        expect(calls[0].url.startsWith(`${expected}/fetch/en-us/item/1?`)).toBe(true);
        expect(calls[0].headers.Guid).toBe('some-guid-u');
    });

    it.each([
        'https://proxy.example.com/v1/some-guid-u',
        'https://proxy.example.com/v1',
        'https://proxy.example.com/v2/some-guid-u',
        'https://proxy.example.com/v3/another-guid-u',
    ])('a custom baseUrl %s throws', (baseUrl) => {
        expect(() => api({ baseUrl })).toThrow('calls /v3/some-guid-u');
    });

    const refusal = 'This instance is not on the new data model. Use the v1 routes or the 2.x SDK, or upgrade the instance.';

    it.each([
        ['plain text', refusal],
        ['the API error body', JSON.stringify({ error: refusal, statusCode: 409, exceptionMessage: refusal })],
    ])('a 409 (%s) returns undefined and logs the server message', async (_name, body) => {
        response = { status: 409, body };
        const error = jest.spyOn(console, 'error').mockImplementation(() => { });
        expect(await api({ logLevel: 'warn' }).getContentItem({ contentID: 1, locale: 'en-us' })).toBeUndefined();
        expect(error.mock.calls.flat().join(' ')).toContain(refusal);
        error.mockRestore();
    });

    it.each([
        ['plain text', refusal],
        ['the API error body', JSON.stringify({ error: refusal, statusCode: 409, exceptionMessage: refusal })],
    ])('with throwOnError a 409 (%s) throws with the server message', async (_name, body) => {
        response = { status: 409, body };
        const err = await api({ throwOnError: true }).getContentItem({ contentID: 1, locale: 'en-us' }).catch((e: any) => e);
        expect(err).toBeInstanceOf(agilityFetch.FetchApiError);
        expect(err.status).toBe(409);
        expect(err.message).toContain(refusal);
        expect(err.message).not.toContain('{');
    });
});
