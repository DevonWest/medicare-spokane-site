import sitemap from "../app/sitemap";
import { siteConfig } from "./site";

// Use the same first-party paths that we publish to Google. Do not fetch a
// remote sitemap or turn third-party URLs into local inspection requests.
const origin = new URL(siteConfig.url).origin;
export const publicMonitoringPaths = Object.freeze([
  ...new Set(sitemap().map(({ url }) => {
    const page = new URL(url);
    if (page.origin !== origin || page.search || page.hash || page.username || page.password) {
      throw new Error("Expected an unparameterized first-party URL in the Spokane sitemap.");
    }
    return page.pathname as `/${string}`;
  })),
]);
