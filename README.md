[![Build Status](https://agility.visualstudio.com/Agility%20CMS/_apis/build/status/Fetch%20API/Agility%20Content%20Fetch%20JS%20SDK?branchName=master)](https://agility.visualstudio.com/Agility%20CMS/_build/latest?definitionId=59&branchName=master)
[![Netlify Status](https://api.netlify.com/api/v1/badges/c45f5d6e-923b-4019-820e-826e6185017d/deploy-status)](https://app.netlify.com/sites/agilitydocs/deploys)

# Agility Content Fetch JS SDK

This is the official JavaScript/TypeScript library for accessing live and preview content from your [Agility CMS](https://agilitycms.com) instance.

You can use this in both Node.js and browser-based JavaScript apps.

Don't have an Agility CMS instance? Sign up for [Free Trial](https://agilitycms.com/free) today!

## Features

- Query the high-availability, CDN-backed Agility Fetch REST API
- Get a sitemap for a given channel
- Get a page, including its content zones, modules, and their content
- Get a content item
- Query a content list using a filter syntax
- Get the details of a media gallery
- Keep track of syncing content to your app

## Getting Started

In order to use this SDK, you'll need to install the `@agility/content-fetch` package and you'll also need to authenticate your requests.

### Prerequisites

You must have access to an Agility instance to retrieve the _guid_ and generate your _apiKey_. Or, you must have these values provided to you.

### Installation

**npm**

```
npm install @agility/content-fetch
```

**yarn**

```
yarn add @agility/content-fetch
```

### Making a Request

```javascript
import agility from "@agility/content-fetch"

//initialize the api client
const api = agility.getApi({
	guid: "[guid]",
	apiKey: "[your-api-key]",
})

//make the request: get a content item with the ID 22 in locale 'en-us'
const contentItems = await api.getContentItem({
	contentID: 22,
	locale: "en-us",
})
```

### Which version to use

The major version of this package matches the data model of your instance, and matches the other Agility JavaScript SDKs (`@agility/management-sdk`, `@agility/content-sync`):

| Your instance | `@agility/content-fetch` | `@agility/content-sync` | `@agility/management-sdk` |
|---|---|---|---|
| Classic data model | 2.x | 2.x (`beta-2.x` until released) | 2.x |
| New data model | 3.x (from 3.0.2) | 3.x | 3.x |

3.x calls the Fetch API's `/v3/` routes and works only with an instance on the new data model. If your instance is Classic, stay on 2.x. Fixes for the Classic line ship from the `release/2.x` branch.

The API refuses a `/v3/` request for any other instance with a 409: "This instance is not on the new data model. Use the v1 routes or the 2.x SDK, or upgrade the instance." Every method then throws an `AgilityDataModelError`, whether or not `throwOnError` is set, and the message says what to do. To fix it, install 2.x for a Classic instance (`npm install @agility/content-fetch@^2`), or upgrade the instance to the new data model.

```javascript
import agility, { AgilityDataModelError } from "@agility/content-fetch"

try {
	const sitemap = await api.getSitemapFlat({ channelName: "website", locale: "en-us" })
} catch (error) {
	if (error instanceof AgilityDataModelError) {
		console.error(error.message) // also: error.status (409), error.url, error.serverMessage
	}
	throw error
}
```

`@agility/nextjs` 16.4.0-beta.2 or later throws an error with the same name and fields from its own page helpers. `instanceof` the class from `@agility/content-fetch` is true for both. The error is also a `FetchApiError`, and with `throwOnError: true` its `name` stays `FetchApiError`, so code that already catches it that way keeps working.

### Custom `baseUrl`

Requests go to `{baseUrl}/{fetch|preview}/{locale}/...`, where the base URL ends in `/v3/{guid}`. If yours doesn't, the SDK adds what is missing (`/v3`, the guid, or both). A URL for another version, such as one containing `/v1/`, throws a `TypeError`. A proxy must forward the `/v3/{guid}/...` path to the Fetch API unchanged. The base URL must start with `https://`; any other scheme throws.

### Variants and GUIDs (personalization)

Content items and pages can carry `variants` (alternative versions of the item's fields, or of the page's title, SEO and zones, used by personalization). They are in the response only when there are some. `properties.guid` is also there. The types describe both:

```typescript
import agility, { ContentItem, Page } from "@agility/content-fetch"

const item: ContentItem = await api.getContentItem({ contentID: 129, locale: "en-us" })
for (const variant of item.variants ?? []) {
	console.log(variant.key, variant.fields)
}

const page: Page = await api.getPage({ pageID: 2, locale: "en-us" })
console.log(page.properties.guid, page.variants?.map((v) => v.key))
```

### Telling "not found" apart from "failed" (`throwOnError`)

By default a request that fails (a 5xx, a timeout, a network error, a body that isn't JSON) returns `undefined`, the same as a 404. The one exception is a 409, which always throws (see [Which version to use](#which-version-to-use)). With a data cache (Next.js ISR or `"use cache"`), that `undefined` can be cached, and one failed request becomes a lasting "not found".

Set `throwOnError: true` to tell them apart. A 404 still returns `undefined`; anything else throws a `FetchApiError` with `status` (undefined when no response came back) and `url`, so nothing is cached and the next request tries again. It is off by default, so existing code is unchanged.

```javascript
import agility, { FetchApiError } from "@agility/content-fetch"

const api = agility.getApi({ guid: "[guid]", apiKey: "[your-api-key]", throwOnError: true })

const page = await api.getPage({ pageID: 2, locale: "en-us" }) // undefined only for a 404
```

### Returning only some fields (`fields`)

`getContentList` takes `fields`, a comma separated list of the fields to return on each item. Names are case-sensitive and match the API's casing. Filters, sort, paging and `totalCount` are unaffected.

```javascript
const posts = await api.getContentList({
	referenceName: "posts",
	locale: "en-us",
	fields: "fields.title,fields.uRL",
})
```

### Naming the app that makes the requests

Set `source` to say which app is calling, so usage can be reported by where it comes from (your production site, a staging site, a mobile app, a build job):

```javascript
const api = agility.getApi({
	guid: "[guid]",
	apiKey: "[your-api-key]",
	source: "prod-website",
})
```

It is sent on every request as the `Agility-Source` header. It must be at most 64 characters of letters, digits, spaces and `_ . : / -`; anything else throws a `TypeError` from `getApi`. When `source` is not set, no header is sent. It is a label, not a credential: it doesn't change what the API returns or how responses are cached.

## Documentation

Full documentation for this SDK can be found in our [Agility Fetch JS SDK Reference Doc](https://agilitycms.com/docs/javascript/content-fetch-js-sdk).

For docs & help around Agility CMS, please see [Agility CMS Documentation](https://agilitycms.com/docs)

## Tutorials

[About using the Content Fetch API and authenticating API calls](https://agilitycms.com/docs/developers/content-fetch-api)

[Retrieving your API Key(s), Guid, and API URL](https://agilitycms.com/docs/training-guide/admin-api-keys)

[Making your First Call with the Content Fetch API](https://agilitycms.com/docs/training-guide/developer-api-basics)

[Calilng the Content Fetch API using the Javascript SDK](https://agilitycms.com/docs/javascript/content-fetch-js-sdk)

[Page Management in a Headless CMS](https://agilitycms.com/docs/developers/page-management-in-a-headless-cms)

[Using Agility CMS with Next.js](https://agilitycms.com/docs/nextjs)

[Creating a Next.js component in Agility CMS](https://agilitycms.com/docs/training-guide/developer-component-development)

[Creating a page model in Agility CMS](https://agilitycms.com/docs/developers/page-models)

[Deploying your Agility CMS Next.js app to Vercel](https://agilitycms.com/docs/nextjs/deploying-next-js-to-vercel)

[Webhooks](https://agilitycms.com/docs/developers/webhooks)

## Contributing

If you would like to contribute to this SDK, you can fork the repository and submit a pull request. We'd love to include your updates.

### Running the Tests

An essential part of contributing to this SDK is adding and running unit tests to ensure the stability of the project.

```
> npm run test
```

`npm run test` runs the tests that need no network. Ten more test files call a live Fetch API, set in `test/apiClients.config.ts`. They need an API that serves the `/v3/` routes and an instance on the new data model, so they run only when you ask for them:

```
> npm run test:live
```

### Publishing a New Release

Releases are published to npm automatically by [`.github/workflows/npm-publish.yml`](.github/workflows/npm-publish.yml) whenever a `v*` tag is pushed to the repo. To cut a release:

1. Bump the `version` field in `package.json` (following [semver](https://semver.org)) and merge that change into `master`.
2. Tag the merge commit and push the tag:
   ```
   git tag v2.0.12
   git push origin v2.0.12
   ```
3. The workflow verifies the tag matches `package.json`'s version, builds the package, and publishes it to npm under the `beta` dist-tag.
4. Once you've verified the `beta` release, promote it to `latest`:
   ```
   npm dist-tag add @agility/content-fetch@2.0.12 latest
   ```

Publishing uses npm's [Trusted Publishing](https://docs.npmjs.com/trusted-publishers) (OIDC) — no `NPM_TOKEN` secret is stored in this repo.
