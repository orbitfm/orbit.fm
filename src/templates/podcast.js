import React from 'react';
import { graphql } from 'gatsby';

import Layout from '../components/Layout';
import PageWithSidebar from '../components/PageWithSidebar';
import PodcastInfo from '../components/PodcastInfo';
import Subscribe from '../components/Subscribe';
import EpisodeListing from '../components/EpisodeListing';

export default ({ data }) => {
  const podcast = data.podcast;

  const episodes = podcast.episodes
    ? podcast.episodes.sort((a, b) => {
        if (a.publicationDate > b.publicationDate) {
          return -1;
        }
        if (b.publicationDate > a.publicationDate) {
          return 1;
        }
        return 0;
      })
    : [];

  return (
    <Layout description={podcast.shortDescription}>
      <PageWithSidebar
        title={podcast.name}
        headTitle={podcast.name}
        description={podcast.shortDescription}
        color={podcast.primaryColor}
        sidePanelChildren={
          <PodcastInfo
            fluidImage={podcast.image.childImageSharp.gatsbyImageData}
            podcastDescription={podcast.description}
            podcastName={podcast.name}
            podcastHosts={podcast.hosts}
            podcastPath={`/${podcast.fields.slug}`}
          />
        }
      >
        <Subscribe links={podcast.subscriptionLinks} />
        <h2>Latest Episodes</h2>
        {episodes
          ? episodes.map(e => (
              <EpisodeListing
                key={e.id}
                shortDescription={e.shortDescription}
                publicationDate={e.publicationDate}
                name={e.name}
                path={e.fields.path}
                hosts={(e.hosts || []).map(h => h.name)}
                podcastName={e.podcast.name}
                podcastPath={`/${e.podcast.fields.slug}`}
              />
            ))
          : null}
      </PageWithSidebar>
    </Layout>
  );
};

export const query = graphql`
  query PodcastQuery($id: String!) {
    podcast(id: { eq: $id }) {
      name
      shortDescription
      description
      image {
        childImageSharp {
          gatsbyImageData(
            layout: FULL_WIDTH
            placeholder: BLURRED
            breakpoints: [80, 160, 320, 480, 640]
            sizes: "(max-width: 320px) 100vw, 320px"
          )
        }
      }
      fields {
        slug
      }
      subscriptionLinks {
        url
        linkType {
          image {
            childImageSharp {
              gatsbyImageData(layout: FIXED, width: 40, placeholder: BLURRED)
            }
          }
        }
      }
      primaryColor
      hosts {
        id
        name
        fields {
          slug
        }
        image {
          childImageSharp {
            gatsbyImageData(
              layout: FULL_WIDTH
              placeholder: BLURRED
              breakpoints: [25, 50, 100, 150, 200]
              sizes: "(max-width: 100px) 100vw, 100px"
            )
          }
        }
      }
      episodes {
        id
        name
        shortDescription
        publicationDate
        fields {
          path
        }
        hosts {
          name
        }
        podcast {
          name
          fields {
            slug
          }
        }
      }
    }
  }
`;
