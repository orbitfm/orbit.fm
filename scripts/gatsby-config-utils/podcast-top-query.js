const podcastTopQuery = `
  {
    allContentfulPodcast(filter: { active: { eq: true } } sort: { name: ASC }) {
      edges {
        node {
          id
          name
          description {
            description
          }
          image {
            file {
              url
            }
          }
          fields {
            slug
          }
          episode {
            id
            contentful_id
            spaceId
            episodeNumber
            audioUrl
            name
            shortDescription
            publicationDate
            audioLength
            duration
            hosts {
              name
            }
            fields {
              showNotesFormatted
              path
            }
            podcast {
              name
              image {
                file {
                  url
                }
              }
              fields {
                slug
              }
            }
          }
        }
      }
    }
  }`;

module.exports = podcastTopQuery;
