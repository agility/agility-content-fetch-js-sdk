import getSitemapFlat, { SitemapFlatRequestParams } from './methods/getSitemapFlat'
import getSitemapNested, { SitemapNestedRequestParams } from './methods/getSitemapNested'
import getContentItem, { ContentItemRequestParams } from './methods/getContentItem'
import getContentList, { ContentListRequestParams } from './methods/getContentList'
import getPage, { PageRequestParams } from './methods/getPage'
import getPageByPath, { PageByPathRequestParams } from './methods/getPageByPath'
import getGallery, { GalleryRequestParams } from './methods/getGallery'
import getUrlRedirections, { UrlRedirectionsRequestParams } from './methods/getUrlRedirections'

import getSyncContent, { SyncContentRequestParams } from './methods/getSyncContent'
import getSyncPages, { SyncPagesRequestParams } from './methods/getSyncPages'
import { logError, logDebug, logInfo, logDebugDetails, headersToObject } from './utils'
import { Config } from './types/Config'
import { isHttps, isValidSource } from './utils'
import * as types from './types'
import { RequestParams } from './types/Client'
import { TypeError, AgilityDataModelError, FetchApiError } from './types/errors/Errors'

/**
 * How to create an instance of an an API client for the Agility Content Fetch REST API.
 * @func
 * @name getApi
 * @memberof AgilityFetch
 * @param {Object} config - API intialization params.
 * @param {string} config.guid - The guid that represents your instance.
 * @param {string} config.apiKey - The secret token that represents your application.
 * @param {boolean} [config.isPreview] - If your access token is for preview, then set this to true.
 * @param {Object} [config.caching] - Optional Caching options. Caching is disabled by default.
 * @param {number} [config.caching.maxAge] - In miliseconds. Default value is *0* (disabled). Recommeded value is *180000* (3 mins). Requests are cached in memory only (node or browser).
 * @param {string} [config.baseUrl] - Optionally override the default API Base Url. It is made to end in `/v3/{guid}`:
 *   either part is added when missing. A baseUrl for another API version throws a TypeError.
 * @param {string} [config.source] - Optionally name the app making the requests (such as "prod-website"). Sent as the `Agility-Source` header. At most 64 letters, digits, spaces and `_ . : / -`.
 * @return {AgilityFetch.Client}
 * @example
 *
 * import agility from '@agility/content-fetch'
 *
 * const api = agility.getApi({
 *   guid: '191309ca-e675-4be2-bb29-351879528707',
 *   apiKey: 'aGd13M.fa30c36e553a36f871860407e902da9a7375322457acd6bcda038e60af699411',
 *   isPreview: false
 * });
 */


const defaultConfig: Config = {
	baseUrl: null,
	isPreview: false,
	guid: null,
	apiKey: null,
	locale: null,

	headers: {},
	requiresGuidInHeaders: false,
	logLevel: 'warn',
	debug: false,
	caching: {
		maxAge: 0 //caching disabled by default
	}
};


// 3.x is the new data model, which the Fetch API serves on its /v3 routes only. There is no option to
// pick another version: /v1 and the bare routes answer without content variants and typed values.
function buildBaseUrl(guid: string) {

	const baseUrlSuffixes: { [key: string]: string } = {
		u: '',
		c: '-ca',
		e: '-eu',
		a: '-aus',
		d: '-dev',
		us2: '-usa2'
	};

	// Match for -us2, -c, -u, -e, -a, -d at the end of the guid
	const match = guid.match(/-(us2|[ucead])$/);

	if (match) {
		const env = match[1];
		if (baseUrlSuffixes.hasOwnProperty(env)) {
			const url = `https://api${baseUrlSuffixes[env]}.aglty.io/v3/${guid}`;
			return url;
		}
	}

	// use default url
	// the guid has to be in the path too: the API only reads a /v3 request's guid from there
	const legacyUrl = `https://${guid}-api.agilitycms.cloud/v3/${guid}`;
	return legacyUrl;
}

/**
 * Turns a custom `baseUrl` into one that ends in `/v3/{guid}`, so a custom URL can't call an older route.
 */
function buildCustomBaseUrl(baseUrl: string, guid: string) {
	const url = baseUrl.replace(/\/+$/, '');
	const path = url.replace(/^https:\/\/[^/]*/i, '').toLowerCase();
	const id = guid.toLowerCase();

	if (path.endsWith(`/v3/${id}`)) return url;

	if (/\/v[12](\/|$)/.test(path) || /\/v3\//.test(path)) {
		throw new TypeError(`The baseUrl (${baseUrl}) can't be used: @agility/content-fetch 3.x calls /v3/${guid}. Pass a baseUrl that ends in /v3/${guid}, or leave the version off.`);
	}

	if (path.endsWith('/v3')) return `${url}/${guid}`;
	if (path.endsWith(`/${id}`)) return `${url.slice(0, -(guid.length + 1))}/v3/${guid}`;
	return `${url}/v3/${guid}`;
}

function validateConfigParams(configParams: Config) {

	if (!configParams.guid || configParams.guid.length == 0) {
		throw new TypeError('You must provide a guid.');
	} else if (!configParams.apiKey || configParams.apiKey.length == 0) {
		throw new TypeError('You must provide an access token.');
	} else if (configParams.caching && isNaN(configParams.caching.maxAge)) {
		throw new TypeError('When specifying a cache maxAge, you must set a number value in miliseconds, i.e. 180000 (3 mins).');
	} else if (configParams.baseUrl && !isHttps(configParams.baseUrl)) {
		throw new TypeError(`When specifying a baseUrl (${configParams.baseUrl}), it must be over HTTPs.`);
	} else if (configParams.source !== undefined && configParams.source !== null && !isValidSource(configParams.source)) {
		throw new TypeError('When specifying a source, it must be at most 64 characters of letters, digits, spaces and _ . : / -, i.e. "prod-website".');
	} else {
		return;
	}
}

export interface ApiClientInstance {
	config: Config;
	makeRequest(req: any): Promise<any>; // Replace 'any' with the proper type for req if possible.
	getSitemapFlat(params: SitemapFlatRequestParams): Promise<any>;
	getSitemapNested(params: SitemapNestedRequestParams): Promise<any>;
	getContentItem(params: ContentItemRequestParams): Promise<any>;
	getContentList(params: ContentListRequestParams): Promise<any>;
	getPage(params: PageRequestParams): Promise<any>;
	getPageByPath(params: PageByPathRequestParams): Promise<any>;
	getGallery(params: GalleryRequestParams): Promise<any>;
	getUrlRedirections(params: UrlRedirectionsRequestParams): Promise<any>;
	getSyncContent(params: SyncContentRequestParams): Promise<any>;
	getSyncPages(params: SyncPagesRequestParams): Promise<any>;

}

class ApiClient {
	config!: Config;

	constructor(userConfig: Config) {

		//merge our config - user values will override our defaults
		let config: Config = {
			...defaultConfig,
			...userConfig
		};

		//compute the base Url
		if (!config.baseUrl) {
			config.baseUrl = buildBaseUrl(config?.guid || '');
		} else {
			//we are using a custom url, make sure we include the guid in the headers
			config.requiresGuidInHeaders = true;
			config.baseUrl = buildCustomBaseUrl(config.baseUrl, config.guid || '');
		}

		this.config = config;


	}

	types = types;

	async getContentItem(params: ContentItemRequestParams) {
		return getContentItem.call(this, params);
	}

	async getContentList(params: ContentListRequestParams) {
		return getContentList.call(this, params);
	}

	async getGallery(params: GalleryRequestParams) {
		return getGallery.call(this, params);
	}

	async getPage(params: PageRequestParams) {
		return getPage.call(this, params);
	}

	async getPageByPath(params: PageByPathRequestParams) {
		return getPageByPath.call(this, params);
	}

	async getSitemapFlat(params: SitemapFlatRequestParams) {
		return getSitemapFlat.call(this, params);
	}

	async getSitemapNested(params: SitemapNestedRequestParams) {
		return getSitemapNested.call(this, params);
	}

	async getUrlRedirections(params: UrlRedirectionsRequestParams) {
		return getUrlRedirections.call(this, params);
	}

	async getSyncContent(params: SyncContentRequestParams) {
		return getSyncContent.call(this, params);
	}

	async getSyncPages(params: SyncPagesRequestParams) {
		return getSyncPages.call(this, params);
	}

	//the function that actually makes ALL our requests
	async makeRequest(reqConfig: RequestParams) {

		const isPreview = !!this.config.isPreview
		const apiType = isPreview ? 'preview' : 'fetch'
		const startTime = Date.now();
		const fullUrl = `${reqConfig.baseURL}${reqConfig.url}`

		logDebug({ config: this.config, message: `AgilityCMS Fetch API LOG: ${fullUrl}` });

		try {

			let init: any = {
				...this.config.fetchConfig,
				method: "GET",
				headers: {
					...reqConfig.headers,
					'Content-Type': 'application/json',
					'Accept': 'application/json',
				}
			}

			//MOD: joelv - add some extra caching stuff here for next.js
			if (isPreview) {
				init.cache = "no-store"
				delete init.next
			}

			logDebugDetails({
				config: this.config,
				details: {
					type: 'request',
					url: fullUrl,
					method: init.method,
					guid: this.config.guid,
					apiType,
					requestHeaders: init.headers,
					timestamp: new Date().toISOString()
				}
			});

			const response = await fetch(fullUrl, init)
			const duration = Date.now() - startTime;

			if (!response.ok) {
				// *** NOT ok ***

				let errorBody = '';
				try {
					errorBody = await response.text();
				} catch (e) {
					errorBody = 'Unable to read error response body';
				}

				logDebugDetails({
					config: this.config,
					details: {
						type: 'error',
						url: fullUrl,
						method: init.method,
						guid: this.config.guid,
						apiType,
						statusCode: response.status,
						statusText: response.statusText,
						requestHeaders: init.headers,
						responseHeaders: headersToObject(response.headers),
						responsePreview: errorBody.substring(0, 2000),
						responsePreviewTruncated: errorBody.length > 2000,
						duration,
						timestamp: new Date().toISOString()
					}
				});

				const bodySnippet = errorBody ? ` Response body: ${errorBody.substring(0, 500)}` : '';

				//if not found, just return
				if (response.status === 404) {
					logInfo({ config: this.config, message: `AgilityCMS Fetch API: Request returned a ${response.status} response for ${fullUrl}. ${response.statusText}.${bodySnippet}` })
					return
				}

				// all other errors
				logError({ config: this.config, message: `AgilityCMS Fetch API ERROR: Request returned a ${response.status} (${response.statusText}) response for ${fullUrl}. Duration: ${duration}ms.${bodySnippet}` })

				//409 is the API refusing an instance that isn't on the new data model. Nothing can be read from it,
				//so this always throws: `undefined` would look like "not found".
				if (response.status === 409) {
					const refusal = new AgilityDataModelError(getServerMessage(errorBody), fullUrl)
					if (this.config.throwOnError) refusal.name = 'FetchApiError'
					throw refusal
				}

				if (this.config.throwOnError) {
					throw new FetchApiError(`AgilityCMS Fetch API: ${response.status} ${response.statusText} for ${fullUrl}`, fullUrl, response.status)
				}
				return
			}

			// *** OK ***
			let data = await response.json()

			logDebugDetails({
				config: this.config,
				details: {
					type: 'response',
					url: fullUrl,
					method: init.method,
					guid: this.config.guid,
					apiType,
					statusCode: response.status,
					statusText: response.statusText,
					responseHeaders: headersToObject(response.headers),
					contentType: response.headers.get('content-type') ?? undefined,
					contentLength: response.headers.get('content-length') ?? undefined,
					duration,
					timestamp: new Date().toISOString()
				}
			});

			if (this.config.debug) {
				// Add response headers to the data for backward compatibility
				data['agilityResponseHeaders'] = response.headers
			}

			return data

		} catch (error) {
			//an error response, already logged above (a 409, or throwOnError)
			if (error instanceof FetchApiError) throw error

			const duration = Date.now() - startTime;

			logDebugDetails({
				config: this.config,
				details: {
					type: 'error',
					url: fullUrl,
					method: 'GET',
					guid: this.config.guid,
					apiType,
					errorName: error instanceof Error ? error.name : undefined,
					errorMessage: error instanceof Error ? error.message : String(error),
					errorStack: error instanceof Error ? error.stack : undefined,
					duration,
					timestamp: new Date().toISOString()
				}
			});

			logError({ config: this.config, message: `AgilityCMS Fetch API ERROR: Request failed for ${fullUrl} after ${duration}ms ... ${error}` })
			if (this.config.throwOnError) {
				throw new FetchApiError(`AgilityCMS Fetch API: request failed for ${fullUrl}: ${error}`, fullUrl, undefined, error)
			}
		}
	}
}


/** The message in an error response: the `error` or `message` of a JSON body, otherwise the body itself. */
function getServerMessage(body: string) {
	try {
		const parsed = JSON.parse(body);
		if (typeof parsed === 'string') return parsed;
		const message = parsed?.error ?? parsed?.message;
		if (typeof message === 'string') return message;
	} catch (e) {
		//plain text
	}
	return body.substring(0, 500).trim();
}

export function getApi(config: Config) {
	validateConfigParams(config);
	if (!config.fetchConfig) config.fetchConfig = {}
	return new ApiClient(config);
}

export default getApi;