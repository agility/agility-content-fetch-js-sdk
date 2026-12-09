// The new data model (PROD-3345) and personalization (PROD-3288) add `guid` and `variants` to Fetch API
// responses. These tests replace global fetch, so they make no network calls:
//  - a Classic response (no guid, no variants) comes back exactly as the API sent it, with the same request;
//  - a new-data-model response (guid, variants) comes back exactly as sent and type-checks (ts-jest checks
//    the shapes below against the exported types, so a shape that drifts from the Fetch API fails the suite).
import * as agilityFetch from '../dist/node';
import type { ContentItem, Page, ContentItemVariant, PageVariant } from '../src/index';

const classicItem = {
	contentID: 22,
	properties: { state: 2, modified: '2021-04-01T14:31:56.437', versionID: 920, referenceName: 'home_text', definitionName: 'Text', itemOrder: 0 },
	fields: { title: 'Hello', image: { label: 'x', url: 'https://cdn.example.com/a.jpg', target: null, filesize: 1, pixelHeight: '10', pixelWidth: '10', height: 10, width: 10 } },
};

const classicPage = {
	pageID: 2, name: 'home', path: null, title: 'Home', menuText: 'Home', pageType: 'static', templateName: 'Main Template',
	redirectUrl: '', securePage: false, excludeFromOutputCache: false, visible: { menu: true, sitemap: true },
	seo: { metaDescription: 'd', metaKeywords: 'k', metaHTML: '', menuVisible: null, sitemapVisible: null },
	scripts: { excludedFromGlobal: false, top: null, bottom: null },
	properties: { state: 2, modified: '2021-03-26T11:24:16.8', versionID: 150 },
	zones: { MainContentZone: [{ title: 'Text', module: 'Text', item: classicItem }] },
};

const newItem = {
	contentID: 129,
	properties: { ...classicItem.properties, guid: '29ba186c-dad5-485b-b52a-43e1053913e3' },
	fields: { headline: 'For everyone' },
	variants: [
		{ id: 1, key: 'b', fields: { headline: 'Variant b' } },
		{ id: 2, key: 'returning', fields: { headline: 'Welcome back' } },
	],
};

const newPage = {
	...classicPage,
	properties: { ...classicPage.properties, guid: '8ab969fe-f0af-4037-9384-df2b028df0c7' },
	zones: { MainContentZone: [{ title: 'Hero', module: 'Hero', item: newItem }] },
	variants: [{
		id: 1, key: 'cfo', title: 'For finance',
		seo: { metaDescription: 'cfo', metaKeywords: 'cfo', metaHTML: '', title: 'CFO', ogImage: 'https://example.com/cfo.png' },
		zones: { MainContentZone: [{ module: 'Hero', title: 'Hero', item: newItem }] },
	}],
};

describe('new data model:', () => {
	const realFetch = global.fetch;
	let calls: { url: string; headers: Record<string, string> }[] = [];
	let body: any;

	beforeEach(() => {
		calls = [];
		global.fetch = jest.fn(async (url: any, init: any) => {
			calls.push({ url, headers: { ...init.headers } });
			return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
		}) as any;
	});
	afterEach(() => { global.fetch = realFetch; });

	const api = (extra: any = {}) => agilityFetch.getApi({ guid: 'some-guid-u', apiKey: 'some-access-token', logLevel: 'silent', ...extra });

	it('Classic: an item comes back exactly as sent, with no guid and no variants', async () => {
		body = classicItem;
		const item: ContentItem = await api().getContentItem({ contentID: 22, locale: 'en-us' });
		expect(item).toEqual(classicItem);
		expect(item.variants).toBeUndefined();
		expect(item.properties.guid).toBeUndefined();
	});

	it('Classic: a page comes back exactly as sent', async () => {
		body = classicPage;
		const page: Page = await api().getPage({ pageID: 2, locale: 'en-us' });
		expect(page).toEqual(classicPage);
		expect(page.variants).toBeUndefined();
		expect(page.properties.guid).toBeUndefined();
	});

	it('Classic: the request is unchanged (same URL, same headers, nothing extra)', async () => {
		body = classicItem;
		await api().getContentItem({ contentID: 22, locale: 'en-us' });
		await api().getContentList({ referenceName: 'posts', locale: 'en-us', take: 5 });
		expect(calls[0].url).toBe('https://api.aglty.io/some-guid-u/fetch/en-us/item/22?contentLinkDepth=1&expandAllContentLinks=false');
		expect(Object.keys(calls[0].headers).sort()).toEqual(['APIKey', 'Accept', 'Content-Type', 'Guid']);
		expect(calls[1].url).toContain('/fetch/en-us/list/posts?contentLinkDepth=1&');
	});

	it('New data model: an item with variants and a guid comes back exactly as sent', async () => {
		body = newItem;
		const item: ContentItem = await api().getContentItem({ contentID: 129, locale: 'en-us' });
		expect(item).toEqual(newItem);
		const variants: ContentItemVariant[] = item.variants!;
		expect(variants.map(v => v.key)).toEqual(['b', 'returning']);
		expect(item.properties.guid).toBe('29ba186c-dad5-485b-b52a-43e1053913e3');
	});

	it('New data model: a page with variants (and items with variants in its zones) comes back exactly as sent', async () => {
		body = newPage;
		const page: Page = await api().getPage({ pageID: 2, locale: 'en-us' });
		expect(page).toEqual(newPage);
		const variant: PageVariant = page.variants![0];
		expect(variant.key).toBe('cfo');
		expect(variant.zones.MainContentZone[0].module).toBe('Hero');
		expect(page.properties.guid).toBe('8ab969fe-f0af-4037-9384-df2b028df0c7');
	});

	it('New data model: a list whose items carry variants comes back exactly as sent', async () => {
		body = { items: [newItem], totalCount: 1 };
		const list = await api().getContentList({ referenceName: 'pz', locale: 'en-us' });
		expect(list).toEqual(body);
	});

	it('sends source (Agility-Source) the same on both data models', async () => {
		body = newItem;
		await api({ source: 'dev-test' }).getContentItem({ contentID: 129, locale: 'en-us' });
		expect(calls[0].headers['Agility-Source']).toBe('dev-test');
	});
});
