import { SEOProperties } from "./SEO";
import { GeoProperties } from "./Geo";


export interface ContentItemProperties {
  state: number
  modified: Date
  versionID: number
  referenceName: string
  definitionName: string
  itemOrder: number
  /**
   * The item's GUID. Only returned for instances on the new data model (3.x); instances on the
   * Classic data model never have it.
   */
  guid?: string
}

/**
 * One variant of a content item (personalization). A variant is a whole alternative set of the item's
 * fields, defined by the item's content model. Only items that have variants carry `variants`.
 * @typedef ContentItemVariant
 * @memberof AgilityFetch.Types
 * @property {number} id - The ID of the variant, unique within its item. It survives a rename.
 * @property {string} key - The key of the variant, unique within its item.
 * @property {Object} fields - The variant's fields.
 */
export interface ContentItemVariant<T = { [key: string]: any }> {
  id: number;
  key: string;
  fields: T;
}

/**
 * Defines a **Content Item** in the CMS
 * @typedef ContentItem
 * @memberof AgilityFetch.Types
 * @property {number} contentID - The unique ID of the content item in this language.
 * @property {ContentItemProperties} properties - The system properties of the content item.
 * @property {Object} fields - A dictionary of the fields and the values of the content item.
 * @property {SEOProperties} seo - Any SEO related fields for the content item. This is only returned for Dynamic Page Items.
 * @property {ContentItemVariant[]} [variants] - The item's variants (personalization), in tab order. Omitted when the item has none, so an item without variants has exactly the shape it always had. Linked content inside each variant is expanded the same way as in `fields`.
 * @property {GeoProperties} [geo] - The item's own GEO / AEO properties (schema.org type, summary, structured data, AI-engine settings). Only items in a list that backs a dynamic page carry it, and it's omitted when the item has none.
*/


export interface ContentItem<T = { [key: string]: any }> {
  contentID: number;
  properties: ContentItemProperties;
  fields: T;
  seo?: SEOProperties;
  geo?: GeoProperties;
  variants?: ContentItemVariant<T>[];
}
