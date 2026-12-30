# Changelog

All notable changes to `@agility/content-fetch`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

**Major versions follow the other Agility JavaScript SDKs:** 2.x is for instances on the Classic data model, 3.x is only for instances on the new data model. See "Which version to use" in the README. (3.0.0 and 3.0.1 were early test builds published under the `canary` tag, and the two betas numbered 3.1.0 are withdrawn; use 3.0.2 or later.)

## [Unreleased]

## [3.0.2-beta.1] - 2026-12-30

A 409 from the Fetch API now throws an error, even for sites that never set `throwOnError`.

### Changed

- **A 409 always throws `AgilityDataModelError`.** The Fetch API answers 409 when 3.x is used with an instance that isn't on the new data model. Before, every method returned `undefined` and the site failed later with an unrelated error. The error is exported, and says to use the 2.x SDK or upgrade the instance. It has `status`, `url` and `serverMessage`, like the `AgilityDataModelError` of `@agility/nextjs` 16.4.0-beta.2 or later, and `instanceof` matches both. It also matches the error of another installed copy of this package. It is also a `FetchApiError`: with `throwOnError`, where a 409 already threw, `name` is still `FetchApiError`. Other statuses are unchanged.

## [3.0.2-beta.0] - 2026-12-22

The 3.x line starts at 3.0.2. This beta is the same code as 3.1.0-beta.1 under its final number.

### Changed

- **Renumbered from 3.1.0 to 3.0.2.** 3.0.0 and 3.0.1 were already used by earlier canary builds, and the two betas numbered 3.1.0 are withdrawn. If you installed `3.1.0-beta.0` or `3.1.0-beta.1`, install this one: `npm install @agility/content-fetch@beta`.
- **3.x calls the Fetch API's `/v3/` routes**, which return `variants` for personalized items and pages.
- **3.x needs an instance on the new data model.** Classic sites stay on 2.x. The API refuses other instances with a 409: you get `undefined` and a logged message, or with `throwOnError` a `FetchApiError` carrying the message.
- A custom `baseUrl` is made to end in `/v3/{guid}`. One that names another API version throws a `TypeError`.
- Field values come back typed (numbers and booleans as such, dates in UTC).

## [3.1.0-beta.1]

Withdrawn. Use 3.0.2-beta.0, which is the same code.

### Changed

- **3.x calls the Fetch API's `/v3/` routes.** 3.1.0-beta.0 called the older routes, which return no `variants`, so a personalized site showed every visitor the default.
- **3.x needs an instance on the new data model.** Classic sites stay on 2.x. The API refuses other instances with a 409: you get `undefined` and a logged message, or with `throwOnError` a `FetchApiError` carrying the message.
- A custom `baseUrl` is made to end in `/v3/{guid}`. One that names another API version throws a `TypeError`.
- Field values come back typed (numbers and booleans as such, dates in UTC).

## [3.1.0-beta.0] - 2026-12-09

A beta of the types for the new data model and personalization.

### Added

- **Variants (personalization, PROD-3288).** `ContentItem.variants` (type `ContentItemVariant`: `id`, `key`, `fields`) and `Page.variants` (type `PageVariant`: `id`, `key`, `title`, `seo`, `zones` of `PageVariantZone`). Both are omitted when there are none, so an item or page without variants has exactly the shape it always had.
- **`guid` (new data model, PROD-3345).** `properties.guid` on items and pages, and `guid` on galleries, gallery media items and URL redirections. Only instances on the new data model have it.
- `ContentZone.title`, `ContentItemProperties` (now exported), `PageVariant`, `PageVariantZone` and `ContentItemVariant` are exported from the package.
- **`source` setting (PROD-3288).** Name the app that makes the requests (`getApi({ ..., source: "prod-website" })`). It is sent on every request as the `Agility-Source` header, so usage can be reported by where it comes from. At most 64 letters, digits, spaces and `_ . : / -`; anything else throws a `TypeError` from `getApi`. Unset sends no header.

### Compatibility

- The new fields are all optional in the types, so existing TypeScript code still compiles.
- Withdrawn. This beta called the pre-v3 routes. Use 3.0.2-beta.0.
