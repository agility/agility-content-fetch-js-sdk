import { Config } from "./types/Config"
import { ContentItem, ContentItemProperties, ContentItemVariant } from "./types/ContentItem"
import { ContentList } from "./types/ContentList"
import { Filter } from "./types/Filter"
import { Gallery } from "./types/Gallery"
import { Page, PageVariant, PageVariantZone } from "./types/Page"
import { PageScripts } from "./types/PageScripts"
import { GeoProperties, GeoAi, SchemaType, LlmsInclude, AiCrawl, StructuredData } from "./types/Geo"
import { SEOProperties, SEORobots } from "./types/SEO"

import { ApiClientInstance, getApi } from "./api-client";
import { ContentReference } from "./types/ContentReference"

export type {
    ApiClientInstance,
    Config,
    ContentItem,
    ContentItemProperties,
    ContentItemVariant,
    ContentList,
    ContentReference,
    Filter,
    Gallery,
    Page,
    PageVariant,
    PageVariantZone,
    PageScripts,
    GeoProperties,
    GeoAi,
    SchemaType,
    LlmsInclude,
    AiCrawl,
    StructuredData,
    SEOProperties,
    SEORobots
}

import { AgilityDataModelError, FetchApiError } from "./types/errors/Errors"

export {
    getApi,
    AgilityDataModelError,
    FetchApiError
}

module.exports = {
    getApi,
    AgilityDataModelError,
    FetchApiError
}