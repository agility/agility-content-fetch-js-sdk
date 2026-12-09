 /**
 * Defines a **Page** in the CMS.
 * @typedef Page
 * @memberof AgilityFetch.Types
 * @property {number} pageID - The unique ID of the page in this language.
 * @property {string} name - The friendly url slug for the page - this is used to make up the URL.
 * @property {string} path - The url path for this page.
 * @property {string} title - The page title for the page, used for SEO and appears in the browser bar/tab.
 * @property {string} menuText - And alternate text field, often used in dynamic menu generation.
 * @property {string} pageType - The type of page. Valid values include *static*, *dynamic*, *dynamic_node*, *link*, and *folder*.
 * @property {string} templateName - The name of the Page Template this page uses.
 * @property {boolean} securePage - This value represents whether this page should be secured within the website.
 * @property {AgilityFetch.Types.SystemProperties} properties The system properties of this page item.
 * @property {Object.<string, AgilityFetch.Types.ContentZone>} zones - Contains a dictionary of content zones for this page and the modules in each zone.
 * @property {string} [redirectUrl] - If this page is a *link*, then this property will show the intended destination redirect.
 * @property {number} [dynamicItemContentID] - If this page is a dynamic page, then this property will show the associated contentID of the dynamic content item.
 * @property {AgilityFetch.Types.SitemapVisibility} visible - Object that contains properties pertaining to the intended visibility of this page for seo and menus.
 * @property {AgilityFetch.Types.PageScripts} [scripts] - The page's custom head/body scripts, and whether it opts out of the instance's global scripts.
 * @property {AgilityFetch.Types.PageVariant[]} [variants] - The page's variants (personalization). Omitted when the page has none.
 * @property {AgilityFetch.Types.GeoProperties} [geo] - The page's GEO / AEO properties (schema.org type, summary, structured data, AI-engine settings). Omitted when the page has none.
 */

    // Define the SystemProperties interface if necessary
    // interface SystemProperties {
    //   // Define properties of AgilityFetch.Types.SystemProperties if needed
    //   // For example:
    //   someProperty: string;
    // }
  
    // Define the ContentZone interface if necessary
    // interface ContentZone {
    //   // Define properties of AgilityFetch.Types.ContentZone if needed
    //   // For example:
    //   someProperty: string;
    // }
  
    // Define the SitemapVisibility type if necessary
    // type SitemapVisibility = {
    //   // Define properties of AgilityFetch.Types.SitemapVisibility if needed
    //   // For example:
    //   isVisible: boolean;
    // };
    
import { ContentZone } from "./ContentZone";
import { SystemProperties } from "./SystemProperties";
import { SitemapVisibility } from "./SitemapVisibility";
import { SEOProperties } from "./SEO";
import { PageScripts } from "./PageScripts";
import { GeoProperties } from "./Geo";
import { ContentItem } from "./ContentItem";
import { ContentReference } from "./ContentReference";

    /**
     * A component placed in a zone of a page variant.
     * @typedef PageVariantZone
     * @memberof AgilityFetch.Types
     */
    export interface PageVariantZone {
      module: string;
      /** The title of the placement, when it has one. */
      title?: string;
      item: ContentItem | ContentReference;
    }

    /**
     * One variant of a page (personalization): an alternative title, SEO and zones, in the same zones as
     * the page. Everything else (name, path, menu, scripts, canonical URL, robots) is the page's own.
     * @typedef PageVariant
     * @memberof AgilityFetch.Types
     * @property {number} id - The ID of the variant, unique within its page.
     * @property {string} key - The key of the variant, unique within its page.
     * @property {string} title - The page title for this variant.
     * @property {AgilityFetch.Types.SEOProperties} [seo] - The SEO properties for this variant.
     * @property {Object.<string, AgilityFetch.Types.PageVariantZone[]>} zones - The zones of this variant.
     */
    export interface PageVariant {
      id: number;
      key: string;
      title: string;
      seo?: Partial<SEOProperties>;
      zones: { [key: string]: PageVariantZone[] };
    }

    export interface Page {
      pageID: number;
      name: string;
      path: string;
      title: string;
      menuText: string;
      pageType: "static" | "dynamic" | "dynamic_node" | "link" | "folder";
      templateName: string;
      securePage: boolean;
      properties: SystemProperties; // Replace with the actual SystemProperties interface
      zones: { [key: string]: ContentZone[] }; // Replace with the actual ContentZone interface
      redirectUrl?: string;
      dynamicItemContentID?: number;
      visible: SitemapVisibility; // Replace with the actual SitemapVisibility type
      seo?: SEOProperties;
      scripts?: PageScripts | null;
      geo?: GeoProperties;
      /** The page's variants (personalization), in tab order. Omitted when the page has none. */
      variants?: PageVariant[];
    }
  