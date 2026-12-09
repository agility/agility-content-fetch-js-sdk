# Changelog

All notable changes to `@agility/content-fetch`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

**Major versions follow the other Agility JavaScript SDKs:** 2.x is for instances on the Classic data model, 3.x is for the new data model and also works on Classic. See "Which version to use" in the README. (3.0.0 and 3.0.1 were early test builds published under the `canary` tag; use 3.1.0 or later.)

## [Unreleased]

## [3.1.0-beta.0] - 2026-12-09

A beta for trying the new data model and personalization. The responses these types describe come from a Fetch API that has the new data model and personalization changes (not on the production API yet): until then you will not see `variants` or `guid`, and nothing here changes what you get back.

### Added

- **Variants (personalization, PROD-3288).** `ContentItem.variants` (type `ContentItemVariant`: `id`, `key`, `fields`) and `Page.variants` (type `PageVariant`: `id`, `key`, `title`, `seo`, `zones` of `PageVariantZone`). Both are omitted when there are none, so an item or page without variants has exactly the shape it always had.
- **`guid` (new data model, PROD-3345).** `properties.guid` on items and pages, and `guid` on galleries, gallery media items and URL redirections. Only instances on the new data model have it.
- `ContentZone.title`, `ContentItemProperties` (now exported), `PageVariant`, `PageVariantZone` and `ContentItemVariant` are exported from the package.
- **`source` setting (PROD-3288).** Name the app that makes the requests (`getApi({ ..., source: "prod-website" })`). It is sent on every request as the `Agility-Source` header, so usage can be reported by where it comes from. At most 64 letters, digits, spaces and `_ . : / -`; anything else throws a `TypeError` from `getApi`. Unset sends no header.

### Compatibility

- **Classic instances behave exactly as in 2.x.** The same requests are made (same URLs, same headers) and the responses are passed through as they arrive. A test checks both against Classic-shaped responses.
- The new fields are all optional in the types, so existing TypeScript code still compiles.
- The client makes no new requests and has no new required options, and nothing is parsed or rewritten: variants and `guid` are the API's own output.
- What 3.x is: the version line that matches the new data model, with the Management SDK 3.x and Sync SDK 3.x. Moving from 2.x needs no code change.

### Not in this version

- The `/v2/` routes with typed field values (numbers and dates instead of strings) are not wrapped yet, and the field value types are not widened: the API's output shape is unchanged until typed publishing is switched on.
