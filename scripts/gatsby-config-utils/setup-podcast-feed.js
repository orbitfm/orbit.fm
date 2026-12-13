const { DateTime } = require('luxon');

const setupPodcastFeed = ({ podcast, categories, siteMetadata }) => {
  const imageUrl =
    podcast.imageUrl !== undefined
      ? podcast.imageUrl
      : podcast.image
      ? `${siteMetadata.siteUrl}${podcast.image.publicURL}`
      : ``;

  return {
    title: podcast.name,
    description: podcast.description,
    feed_url: `${siteMetadata.siteUrl}/${podcast.fields.slug}/feed.rss`,
    site_url:
      podcast.fields.slug === `master`
        ? siteMetadata.siteUrl
        : `${siteMetadata.siteUrl}/${podcast.fields.slug}`,
    image_url: imageUrl,
    managingEditor: `${siteMetadata.ownerEmail} (${siteMetadata.owner})`,
    webMaster: `${siteMetadata.ownerEmail} (${siteMetadata.owner})`,
    copyright: `${new Date().getFullYear()} ${siteMetadata.owner}`,
    language: 'en',
    pubDate: DateTime.fromISO(new Date()).toHTTP(),
    ttl: '60',
    custom_namespaces: {
      itunes: 'http://www.itunes.com/dtds/podcast-1.0.dtd',
    },
    custom_elements: [
      { 'itunes:subtitle': siteMetadata.description },
      { 'itunes:author': siteMetadata.owner },
      { 'itunes:explicit': 'clean' },
      {
        'itunes:summary': siteMetadata.description,
      },
      {
        'itunes:owner': [
          { 'itunes:name': siteMetadata.owner },
          { 'itunes:email': siteMetadata.ownerEmail },
        ],
      },
      {
        'itunes:image': {
          _attr: {
            href: imageUrl,
          },
        },
      },
      ...categories.map(category => ({
        'itunes:category': [
          {
            _attr: {
              text: category.name,
            },
          },
          ...category.sub.map(subcategory => ({
            'itunes:category': {
              _attr: {
                text: subcategory,
              },
            },
          })),
        ],
      })),
    ],
  };
};

module.exports = setupPodcastFeed;
