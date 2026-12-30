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

    const bodies = [
        ['plain text', refusal],
        ['the API error body', JSON.stringify({ error: refusal, statusCode: 409, exceptionMessage: refusal })],
    ];
    const { AgilityDataModelError, FetchApiError } = agilityFetch;
    const locale = 'en-us';
    const methods: [string, (client: any) => Promise<any>][] = [
        ['getContentItem', (c) => c.getContentItem({ contentID: 1, locale })],
        ['getContentList', (c) => c.getContentList({ referenceName: 'posts', locale })],
        ['getPage', (c) => c.getPage({ pageID: 2, locale })],
        ['getPageByPath', (c) => c.getPageByPath({ pagePath: '/home', channelName: 'website', locale })],
        ['getSitemapFlat', (c) => c.getSitemapFlat({ channelName: 'website', locale })],
        ['getSitemapNested', (c) => c.getSitemapNested({ channelName: 'website', locale })],
        ['getGallery', (c) => c.getGallery({ galleryID: 3 })],
        ['getUrlRedirections', (c) => c.getUrlRedirections({})],
        ['getSyncContent', (c) => c.getSyncContent({ syncToken: 0, pageSize: 10, locale })],
        ['getSyncPages', (c) => c.getSyncPages({ syncToken: 0, pageSize: 10, locale })],
    ];
    const thrownBy = (promise: Promise<any>) => promise.then((value) => { throw new Error(`returned ${value}`); }, (e) => e);

    it.each(methods)('%s: a 409 throws AgilityDataModelError, live and preview', async (_name, read) => {
        response = { status: 409, body: JSON.stringify({ error: refusal }) };
        for (const isPreview of [false, true]) {
            const err = await thrownBy(read(api({ isPreview })));
            expect(err).toBeInstanceOf(AgilityDataModelError);
            expect(err).toBeInstanceOf(FetchApiError);
            expect(err).toBeInstanceOf(Error);
            expect(err.name).toBe('AgilityDataModelError');
            expect(err.status).toBe(409);
            expect(err.url).toBe(calls[calls.length - 1].url);
            expect(err.serverMessage).toBe(refusal);
        }
    });

    it.each(methods)('%s: with throwOnError a 409 throws too, named FetchApiError, live and preview', async (_name, read) => {
        response = { status: 409, body: JSON.stringify({ error: refusal }) };
        for (const isPreview of [false, true]) {
            const err = await thrownBy(read(api({ isPreview, throwOnError: true })));
            expect(err).toBeInstanceOf(AgilityDataModelError);
            expect(err).toBeInstanceOf(FetchApiError);
            expect(err.name).toBe('FetchApiError');
            expect(err.status).toBe(409);
            expect(err.url).toBe(calls[calls.length - 1].url);
            expect(err.serverMessage).toBe(refusal);
        }
    });

    it.each(bodies)('a 409 (%s) says what is wrong and what to do, and is logged', async (_name, body) => {
        response = { status: 409, body };
        const error = jest.spyOn(console, 'error').mockImplementation(() => { });
        const err = await thrownBy(api({ logLevel: 'warn' }).getContentItem({ contentID: 1, locale }));
        expect(error.mock.calls.flat().join(' ')).toContain(refusal);
        error.mockRestore();
        expect(err.message).toContain('this instance is not on the new data model');
        expect(err.message).toContain('npm install @agility/content-fetch@^2');
        expect(err.message).toContain('upgrade the instance');
        expect(err.message).toContain(refusal);
        expect(err.message).not.toContain('{');
        expect(err.message).not.toContain('some-access-token');
    });

    it('a 409 with an empty body still throws', async () => {
        response = { status: 409, body: '' };
        const err = await thrownBy(api().getContentItem({ contentID: 1, locale }));
        expect(err).toBeInstanceOf(AgilityDataModelError);
        expect(err.serverMessage).toBe('');
        expect(err.message.endsWith(`${err.url}.`)).toBe(true);
    });

    it.each(bodies)('with throwOnError a 409 (%s) is still named FetchApiError, with the server message last', async (_name, body) => {
        response = { status: 409, body };
        const err = await thrownBy(api({ throwOnError: true }).getContentItem({ contentID: 1, locale }));
        expect(err).toBeInstanceOf(FetchApiError);
        expect(err).toBeInstanceOf(AgilityDataModelError);
        expect(err.name).toBe('FetchApiError');
        expect(err.status).toBe(409);
        // how @agility/nextjs 16.4 reads it
        expect(err.message.split(`${err.url}.`)[1].trim()).toBe(refusal);
    });

    it('instanceof AgilityDataModelError also matches the error of the same name from @agility/nextjs, and nothing else', () => {
        const fromNext = Object.assign(new Error('x'), { name: 'AgilityDataModelError', status: 409 });
        expect(fromNext instanceof AgilityDataModelError).toBe(true);
        expect(fromNext instanceof FetchApiError).toBe(false);
        expect(new FetchApiError('x', 'https://example.com', 500) instanceof AgilityDataModelError).toBe(false);
        for (const other of [new Error('x'), undefined, null, 'AgilityDataModelError', { name: 'AgilityDataModelError' }]) {
            expect((other as any) instanceof AgilityDataModelError).toBe(false);
        }
    });

    it.each([400, 401, 403, 404, 429, 500, 503])('a %s returns undefined as before', async (status) => {
        response = { status, body: '{"error":"no"}' };
        for (const [name, read] of methods) {
            // getUrlRedirections has always rejected when nothing came back
            if (name === 'getUrlRedirections') await expect(read(api())).rejects.toThrow('could not be retrieved');
            else expect(await read(api())).toBeUndefined();
        }
    });

    it.each([400, 401, 403, 429, 500, 503])('with throwOnError a %s throws a plain FetchApiError as before', async (status) => {
        response = { status, body: '{"error":"no"}' };
        const err = await thrownBy(api({ throwOnError: true }).getContentItem({ contentID: 1, locale }));
        expect(err).toBeInstanceOf(FetchApiError);
        expect(err).not.toBeInstanceOf(AgilityDataModelError);
        expect(err.name).toBe('FetchApiError');
        expect(err.status).toBe(status);
    });
});
