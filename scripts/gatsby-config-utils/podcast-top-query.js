const podcastTopQuery = `
  {
    allPodcast(filter: { active: { eq: true } }, sort: { name: ASC }) {
      nodes {
        id
        name
        description
        image {
          publicURL
        }
        fields {
          slug
        }
        episodes {
          id
          guid
          episodeNumber
          audioUrl
          name
          shortDescription
          publicationDate
          audioLength
          duration
          image {
            publicURL
          }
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
              publicURL
            }
            fields {
              slug
            }
          }
        }
      }
    }
  }`;

module.exports = podcastTopQuery;
