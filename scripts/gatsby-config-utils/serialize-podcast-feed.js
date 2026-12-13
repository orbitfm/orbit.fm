const { DateTime } = require('luxon');
const humanizeList = require('humanize-list');

const removeScheme = url => url.replace(/^https?:\/\//, '');

const serializePodcastFeed = ({ podcast, siteMetadata }) =>
  podcast.episodes
    ? podcast.episodes
        .sort((a, b) => {
          if (a.publicationDate > b.publicationDate) {
            return -1;
          }
          if (b.publicationDate > a.publicationDate) {
            return 1;
          }
          return 0;
        })
        .map(episode => {
          const url = `${siteMetadata.siteUrl}/${episode.fields.path}`;
          const image = episode.image || episode.podcast.image;

          return {
            title: `${episode.podcast.name} ${episode.name}`,
            description:
              episode.shortDescription || `Episode ${episode.episodeNumber}`,
            url,
            // Podcast apps identify episodes by their guid, so it must never
            // change once an episode is published. Episodes migrated from
            // Contentful carry the guid they were first published with.
            guid: episode.guid || url,
            author: episode.hosts.map(h => h.name, {
              oxfordComma: true,
            }),
            enclosure: {
              url: `${
                process.env.PODCAST_REDIRECT_URL
                  ? `${process.env.PODCAST_REDIRECT_URL}${removeScheme(
                      episode.audioUrl
                    )}`
                  : episode.audioUrl
              }`,
              length: `${episode.audioLength}`,
              type: 'audio/mp3',
            },
            custom_elements: [
              {
                pubDate: DateTime.fromISO(episode.publicationDate).toHTTP(),
              },
              {
                'itunes:author': humanizeList(
                  episode.hosts.map(h => h.name, { oxfordComma: true })
                ),
              },
              {
                'itunes:subtitle': episode.shortDescription,
              },
              {
                'itunes:summary': episode.shortDescription,
              },
              {
                'content:encoded': `<p>${episode.shortDescription}</p>${
                  episode.fields ? episode.fields.showNotesFormatted : ``
                }`,
              },
              { 'itunes:explicit': 'clean' },
              {
                'itunes:image': {
                  _attr: {
                    href: image
                      ? `${siteMetadata.siteUrl}${image.publicURL}`
                      : ``,
                  },
                },
              },
              { 'itunes:duration': episode.duration },
            ],
          };
        })
    : [];

module.exports = serializePodcastFeed;
