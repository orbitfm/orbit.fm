/**
 * Implement Gatsby's Node APIs in this file.
 *
 * See: https://www.gatsbyjs.org/docs/node-apis/
 */
const path = require(`path`);
const Remarkable = require('remarkable');
const markdown = new Remarkable({ html: true });
const slug = require(`slug`);

// Content lives in JSON files under /content, one directory per type. A file's
// name is its slug: it is what other files use to refer to it, and (for
// podcasts and people) what its URL is built from.
exports.onCreateNode = ({ node, getNode, actions }) => {
  const { createNodeField } = actions;
  const contentTypes = [`Podcast`, `Episode`, `Person`, `LinkType`, `Tag`];

  if (!contentTypes.includes(node.internal.type)) {
    return;
  }

  createNodeField({ node, name: `slug`, value: getNode(node.parent).name });

  if (node.internal.type === `Episode`) {
    createNodeField({
      node,
      name: `path`,
      value: `/${node.podcast}/${
        node.season && node.episodeNumber
          ? `season${node.season}/${node.episodeNumber}`
          : node.episodeNumber !== undefined
          ? node.episodeNumber
          : slug(node.name, { lower: true })
      }`,
    });
    createNodeField({
      node,
      name: `showNotesFormatted`,
      value: node.showNotes ? markdown.render(node.showNotes) : null,
    });
  }

  if (node.internal.type === `Person`) {
    createNodeField({
      node,
      name: `descriptionFormatted`,
      value: markdown.render(node.description || ``),
    });
  }
};

exports.createSchemaCustomization = ({ actions }) => {
  actions.createTypes(`
    type Podcast implements Node @dontInfer {
      name: String!
      active: Boolean
      "Where the podcast comes in lists of shows"
      order: Int
      shortDescription: String
      description: String
      image: File @fileByRelativePath
      primaryColor: String
      secondaryColor: String
      hosts: [Person] @link(by: "fields.slug")
      subscriptionLinks: [ExternalLink]
      "Every episode of this podcast, newest first"
      episodes: [Episode]
      fields: PodcastFields
    }
    type PodcastFields {
      slug: String
    }

    type Episode implements Node @dontInfer {
      name: String!
      podcast: Podcast @link(by: "fields.slug")
      season: Int
      episodeNumber: Int
      shortDescription: String
      publicationDate: String
      recordingDate: String
      duration: String
      audioUrl: String
      audioLength: Int
      "The episode's permanent id in the RSS feeds"
      guid: String
      image: File @fileByRelativePath
      hosts: [Person] @link(by: "fields.slug")
      guests: [Person] @link(by: "fields.slug")
      tags: [Tag] @link(by: "fields.slug")
      showNotes: String
      fields: EpisodeFields
    }
    type EpisodeFields {
      slug: String
      path: String
      showNotesFormatted: String
    }

    type Person implements Node @dontInfer {
      name: String!
      image: File @fileByRelativePath
      description: String
      links: [ExternalLink]
      "Podcasts this person hosts"
      podcasts: [Podcast]
      "Episodes this person hosted or was a guest on, newest first"
      episodes: [Episode]
      fields: PersonFields
    }
    type PersonFields {
      slug: String
      descriptionFormatted: String
    }

    type ExternalLink {
      name: String
      url: String
      linkType: LinkType @link(by: "fields.slug")
    }

    type LinkType implements Node @dontInfer {
      name: String!
      image: File @fileByRelativePath
      fields: LinkTypeFields
    }
    type LinkTypeFields {
      slug: String
    }

    type Tag implements Node @dontInfer {
      name: String!
      tagType: String
      image: File @fileByRelativePath
      fields: TagFields
    }
    type TagFields {
      slug: String
    }
  `);
};

// The JSON files only point one way (an episode names its podcast and its
// people), so resolve the reverse direction here.
exports.createResolvers = ({ createResolvers }) => {
  const findAll = async (context, type, predicate) => {
    const { entries } = await context.nodeModel.findAll({ type });
    return Array.from(entries).filter(predicate);
  };
  // Episodes published on the same day fall back to their numbering.
  const newestFirst = (a, b) =>
    (b.publicationDate || ``).localeCompare(a.publicationDate || ``) ||
    (b.season || 0) - (a.season || 0) ||
    (b.episodeNumber || 0) - (a.episodeNumber || 0);

  createResolvers({
    Podcast: {
      episodes: {
        resolve: async (source, args, context) =>
          (
            await findAll(
              context,
              `Episode`,
              episode => episode.podcast === source.fields.slug
            )
          ).sort(newestFirst),
      },
    },
    Person: {
      podcasts: {
        resolve: async (source, args, context) =>
          (
            await findAll(context, `Podcast`, podcast =>
              (podcast.hosts || []).includes(source.fields.slug)
            )
          ).sort((a, b) => a.order - b.order),
      },
      episodes: {
        resolve: async (source, args, context) => {
          const episodes = await findAll(context, `Episode`, episode =>
            [...(episode.hosts || []), ...(episode.guests || [])].includes(
              source.fields.slug
            )
          );
          const podcasts = await findAll(context, `Podcast`, () => true);
          const order = Object.fromEntries(
            podcasts.map(podcast => [podcast.fields.slug, podcast.order])
          );
          // Episodes of different podcasts published on the same day follow
          // the order of the podcasts.
          return episodes.sort(
            (a, b) =>
              (b.publicationDate || ``).localeCompare(
                a.publicationDate || ``
              ) ||
              order[a.podcast] - order[b.podcast] ||
              newestFirst(a, b)
          );
        },
      },
    },
  });
};

exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions;
  const result = await graphql(`
    {
      allPodcast {
        nodes {
          id
          fields {
            slug
          }
        }
      }
      allEpisode(sort: { fields: { slug: ASC } }) {
        nodes {
          id
          podcast {
            name
          }
          episodeNumber
          fields {
            path
          }
        }
      }
      allPerson {
        nodes {
          id
          fields {
            slug
          }
        }
      }
    }
  `);

  if (result.errors) {
    reporter.panicOnBuild(`Error loading content`, result.errors);
    return;
  }

  result.data.allPodcast.nodes.forEach(node => {
    createPage({
      path: node.fields.slug,
      component: path.resolve(`./src/templates/podcast.js`),
      context: {
        // Data passed to context is available in page queries as GraphQL variables.
        id: node.id,
      },
    });
  });
  const episodePaths = new Set();
  result.data.allEpisode.nodes.forEach(node => {
    // Two episodes can end up with the same path (Web of Tomorrow has two
    // numbered 11). The first one by file name gets the page.
    if (episodePaths.has(node.fields.path)) {
      reporter.warn(`More than one episode has the path ${node.fields.path}`);
      return;
    }
    episodePaths.add(node.fields.path);
    createPage({
      path: node.fields.path,
      component: path.resolve(`./src/templates/episode.js`),
      context: {
        id: node.id,
        podcastName: node.podcast.name,
        episodeNumber: `${node.episodeNumber}`,
      },
    });
  });
  result.data.allPerson.nodes.forEach(node => {
    createPage({
      path: `people/${node.fields.slug}`,
      component: path.resolve(`./src/templates/person.js`),
      context: {
        id: node.id,
      },
    });
  });
};

// React 18's streaming server renderer can leave NUL bytes in the generated
// HTML when a multi-byte character (such as a curly apostrophe) straddles its
// internal buffer boundary. No text is lost, the buffer is just flushed with
// unused bytes. This is fixed in React 19, but react-helmet does not render
// correctly on the server there, so strip them here instead.
exports.onPostBuild = async ({ reporter }) => {
  const fs = require(`fs`);
  const publicDir = path.join(__dirname, `public`);
  let fixed = 0;

  const walk = dir => {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(entry => {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(file);
      } else if (entry.name.endsWith(`.html`)) {
        const html = fs.readFileSync(file);
        if (html.includes(0)) {
          fs.writeFileSync(
            file,
            html.filter(byte => byte !== 0)
          );
          fixed++;
        }
      }
    });
  };
  walk(publicDir);

  if (fixed > 0) {
    reporter.info(`Removed stray NUL bytes from ${fixed} HTML file(s)`);
  }
};
