require('dotenv').config();
const path = require('path');
const generatePodcastFeedConfig = require('./scripts/gatsby-config-utils/generate-podcast-feed-config');
const serializePodcastFeed = require('./scripts/gatsby-config-utils/serialize-podcast-feed');
const setupPodcastFeed = require('./scripts/gatsby-config-utils/setup-podcast-feed');
const query = require('./scripts/gatsby-config-utils/podcast-query');
const topQuery = require('./scripts/gatsby-config-utils/podcast-top-query');

const pascalCase = text =>
  text.replace(/(^|[^a-zA-Z0-9]+)([a-zA-Z0-9])/g, (match, separator, char) =>
    char.toUpperCase()
  );

const contentTypes = {
  podcasts: `Podcast`,
  episodes: `Episode`,
  people: `Person`,
  'link-types': `LinkType`,
  tags: `Tag`,
};

module.exports = {
  // Keep URLs exactly as Gatsby 2 generated them (no forced trailing slash).
  trailingSlash: `ignore`,
  siteMetadata: {
    title: `Orbit FM`,
    description: `Orbit FM is a place with podcasts.`,
    coverArt: ``,
    siteUrl: `https://www.orbit.fm`,
    owner: `Orbit FM`,
    ownerEmail: `hello@orbit.fm`,
    categories: [
      { name: `Technology`, sub: [] },
      { name: `Education`, sub: [] },
    ],
  },
  plugins: [
    {
      resolve: `gatsby-plugin-feed`,
      options: {
        query: topQuery,
        feeds: [
          generatePodcastFeedConfig({
            index: 0,
            name: 'bookbytes',
            title: 'BookBytes',
            categories: [
              { name: `Technology`, sub: [] },
              { name: `Education`, sub: [] },
              { name: `Arts`, sub: ['Books'] },
            ],
          }),
          generatePodcastFeedConfig({
            index: 1,
            name: 'imprint',
            title: 'Imprint',
            categories: [
              { name: `Religion & Spirituality`, sub: [`Christianity`] },
              { name: `Arts`, sub: [`Books`] },
            ],
          }),
          generatePodcastFeedConfig({
            index: 2,
            name: 'talkingdudes',
            title: 'Talking Dudes',
            categories: [
              { name: `Society & Culture`, sub: [] },
              { name: `Education`, sub: [] },
            ],
          }),
          generatePodcastFeedConfig({
            index: 3,
            name: 'weboftomorrow',
            title: 'Web of Tomorrow',
            categories: [
              { name: `Technology`, sub: [] },
              { name: `Education`, sub: [] },
            ],
          }),
          {
            query,
            output: `master.rss`,
            title: 'Orbit FM master feed',
            setup: ({ query }) =>
              setupPodcastFeed({
                categories: [
                  { name: `Technology`, sub: [] },
                  { name: `Education`, sub: [] },
                  { name: `Religion`, sub: [] },
                  { name: `Arts`, sub: ['Books'] },
                ],
                siteMetadata: query.site.siteMetadata,
                podcast: {
                  name: `${query.site.siteMetadata.title} master feed`,
                  fields: {
                    slug: 'master',
                  },
                  description: query.site.siteMetadata.description,
                  imageUrl: `https:${query.site.siteMetadata.coverArt}`,
                },
              }),
            serialize: ({ query }) =>
              serializePodcastFeed({
                podcast: {
                  episodes: query.allPodcast.nodes.reduce(
                    (a, node) => [...a, ...(node.episodes || [])],
                    []
                  ),
                },
                siteMetadata: query.site.siteMetadata,
              }),
          },
        ],
      },
    },

    `gatsby-plugin-react-helmet`,
    `gatsby-plugin-emotion`,
    {
      resolve: `gatsby-plugin-typography`,
      options: {
        pathToConfigModule: `src/utils/typography.js`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        path: `${__dirname}/transcripts`,
        name: 'markdown-pages',
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `data`,
        path: `${__dirname}/src/`,
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        path: `${__dirname}/content`,
        name: `content`,
      },
    },
    // The plugin now fails the build without a tracking ID, so only load it
    // when one is configured (it is optional for local development).
    ...(process.env.GOOGLE_ANALYTICS_TRACKING_ID
      ? [
          {
            resolve: `gatsby-plugin-google-analytics`,
            options: {
              trackingId: process.env.GOOGLE_ANALYTICS_TRACKING_ID,
              anonymize: true,
            },
          },
        ]
      : []),
    `gatsby-plugin-image`,
    `gatsby-transformer-sharp`,
    `gatsby-plugin-sharp`,
    {
      resolve: `gatsby-transformer-json`,
      options: {
        // Files in /content get a type named after their directory. Any other
        // JSON (the transcripts) keeps the plugin's default naming.
        typeName: ({ node, isArray }) =>
          (node.sourceInstanceName === `content` &&
            contentTypes[node.relativeDirectory]) ||
          `${pascalCase(isArray ? node.name : path.basename(node.dir))}Json`,
      },
    },
    `gatsby-plugin-netlify`,
  ],
};
