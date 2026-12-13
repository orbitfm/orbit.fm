/**
 * Implement Gatsby's Node APIs in this file.
 *
 * See: https://www.gatsbyjs.org/docs/node-apis/
 */
const path = require(`path`);
const Remarkable = require('remarkable');
const markdown = new Remarkable({ html: true });
const slug = require(`slug`);
const urlify = a => a.replace(/\s/g, '').toLowerCase();

exports.onCreateNode = ({ node, getNode, actions }) => {
  const { createNodeField } = actions;

  const types = {
    PODCAST: `ContentfulPodcast`,
    EPISODE: `ContentfulEpisode`,
    PERSON: `ContentfulPerson`,
    EPISODE__SHOW_NOTES: 'contentfulEpisodeShowNotesTextNode',
  };

  if (node.internal.type === types.PODCAST) {
    createNodeField({
      node,
      name: `slug`,
      value: urlify(node.name),
    });
  }
  if (node.internal.type === types.EPISODE) {
    createNodeField({
      node,
      name: `path`,
      value: `/${urlify(getNode(node.podcast___NODE).name)}/${
        node.season && node.episodeNumber
          ? `season${node.season}/${node.episodeNumber}`
          : node.episodeNumber !== undefined
          ? node.episodeNumber
          : slug(node.name, { lower: true })
      }`,
    });

    if (node.showNotes___NODE) {
      const showNotes = getNode(node.showNotes___NODE);
      if (showNotes && showNotes.internal) {
        createNodeField({
          node,
          name: 'showNotesFormatted',
          value: markdown.render(showNotes.internal.content),
        });
      }
    }
  }

  if (node.internal.type === types.PERSON) {
    createNodeField({
      node,
      name: `slug`,
      value: slug(node.name, { lower: true }),
    });
    const description =
      node.description___NODE &&
      getNode(node.description___NODE) &&
      getNode(node.description___NODE).internal
        ? getNode(node.description___NODE).internal.content
        : '';
    createNodeField({
      node,
      name: 'descriptionFormatted',
      value: markdown.render(description),
    });
  }
};

exports.createPages = ({ graphql, actions }) => {
  const { createPage } = actions;
  return new Promise((resolve, reject) => {
    graphql(`
      {
        allContentfulPodcast {
          edges {
            node {
              id
              fields {
                slug
              }
            }
          }
        }
        allContentfulEpisode {
          edges {
            node {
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
        }
        allContentfulPerson {
          edges {
            node {
              id
              fields {
                slug
              }
            }
          }
        }
      }
    `).then(result => {
      result.data.allContentfulPodcast.edges.forEach(({ node }) => {
        createPage({
          path: node.fields.slug,
          component: path.resolve(`./src/templates/podcast.js`),
          context: {
            // Data passed to context is available in page queries as GraphQL variables.
            id: node.id,
          },
        });
      });
      result.data.allContentfulEpisode.edges.forEach(({ node }) => {
        createPage({
          path: node.fields.path,
          component: path.resolve(`./src/templates/episode.js`),
          context: {
            // Data passed to context is available in page queries as GraphQL variables.
            id: node.id,
            podcastName: node.podcast.name,
            episodeNumber: `${node.episodeNumber}`,
          },
        });
      });
      result.data.allContentfulPerson.edges.forEach(({ node }) => {
        createPage({
          path: `people/${node.fields.slug}`,
          component: path.resolve(`./src/templates/person.js`),
          context: {
            // Data passed to context is available in page queries as GraphQL variables.
            id: node.id,
          },
        });
      });
      resolve();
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
