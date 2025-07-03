/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.SITE_URL || "https://www.bronislavmusil.com",
  generateRobotsTxt: true,
  // Sitemaps are generated dynamically from fetched Sanity content
  generateIndexSitemap: false,
};