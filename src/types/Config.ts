export interface Config {
  /**
   * The optional baseUrl for the API.  If not provided, the API will use the default baseUrl for the instance.
   * This is mostly used for testing purposes and proxies.
   * Requests always go to `{baseUrl ending in /v3/{guid}}/{fetch|preview}/...`: `/v3` and the guid are added
   * when missing, and a URL for another API version throws a `TypeError`.
   */
  baseUrl?: string | null;

  /**
   * If true, the API will use the Preview API.  If false, it will use the Fetch API. Default is false.
   * Make sure the API Key provided matches this value.
   */
  isPreview?: boolean;

  /**
   * The guid that represents your instance.
   */
  guid?: string | null;

  /**
   * The Fetch or Preview API key.
   */
  apiKey?: string | null;
  locale?: string | null;
  /**
   * Names the app making the requests, such as "prod-website", "staging-website" or "ios-app".
   * Sent on every request as the `Agility-Source` header, so API usage can be reported by where it
   * comes from. At most 64 characters of letters, digits, space and `_ . : / -`. Optional: when it
   * is not set (or is ""), no header is sent. It is a label, not a credential.
   */
  source?: string | null;

  /**
   * Additional headers to include in the request.
   */
  headers?: { [key: string]: string };
  requiresGuidInHeaders?: boolean;

  /**
   * The logging level.  Default is 'warn'.
   */
  logLevel?: 'debug' | 'info' | 'warn' | 'error' | 'silent';

  /**
   * Enable debug mode for detailed logging. Default is false.
   * Detailed logging is also enabled when logLevel is set to 'debug'.
   * When enabled:
   * - Adds comprehensive structured request/response/error logging with timing information,
   *   instance guid, api type (fetch/preview), and request/response headers
   * - Logs error details including status codes, headers, response body previews,
   *   and exception name/message/stack
   * - Sanitizes sensitive data (API keys, auth tokens) in debug output
   * - When debug is true, also includes response headers in the returned data as 'agilityResponseHeaders'
   */
  debug?: boolean;

  /**
   * Optional Caching options. Caching is disabled by default.
   * This is mostly used for Next.js and other server-side rendering frameworks.
   */
  caching?: {
    maxAge?: number; // caching disabled by default
  }

  /**
   * Throw when a request fails, instead of returning `undefined`. Default is false.
   *
   * By default every failure (a 5xx, a timeout, a network error, a body that isn't JSON)
   * returns `undefined`, the same as a 404. With a data cache (Next.js ISR or "use cache"),
   * that `undefined` can be cached, so one failed request becomes a lasting "not found".
   *
   * When true:
   * - a 404 still returns `undefined` (the item, page or sitemap doesn't exist);
   * - anything else throws a `FetchApiError` with the `status` (undefined when no response
   *   came back or the body wasn't JSON) and the request `url`, so the render fails,
   *   nothing is cached, and the next request tries again.
   *
   * A 409 (the instance isn't on the new data model) throws an `AgilityDataModelError` either way.
   */
  throwOnError?: boolean;
  fetchConfig?: any
}