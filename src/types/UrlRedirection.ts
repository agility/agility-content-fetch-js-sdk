 /**
 * Defines **URL Redirection** .
 * @typedef URLRedirection
 * @memberof AgilityFetch.Types
 * @property {Number} id - The id of this URL Redirection
 * @property {String} originUrl - The URL to redirect from
 * @property {String} destinationUrl - The URL to redirect to
 * @property {Number} statusCode - Either a 301 or 302 status code for the redirect
 */

 export interface URLRedirection {
    id: number;
    originUrl: string;
    destinationUrl: string;
    statusCode: 301 | 302;
    /** The redirection's GUID. Only returned for instances on the new data model. */
    guid?: string;
  }
