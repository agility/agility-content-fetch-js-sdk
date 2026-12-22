# Changelog

All notable changes to `@agility/content-fetch`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

**Major versions follow the other Agility JavaScript SDKs:** 2.x is for instances on the Classic data model, 3.x is only for instances on the new data model. See "Which version to use" in the README. (3.0.0 and 3.0.1 were early test builds published under the `canary` tag; use 3.1.0 or later.)

## [Unreleased]

## [3.1.0-beta.1]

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
- This beta called the pre-v3 routes. Use 3.1.0-beta.1.
