import React from 'react';
import styled from '@emotion/styled';
import { graphql } from 'gatsby';

import Layout from '../components/Layout';
import Page from '../components/Page';
import PodcastListing from '../components/PodcastListing';
import EpisodeListingShort from '../components/EpisodeListingShort';

const CircleImage = styled.img`
  border-radius: 50%;
  margin-right: 20px;
`;

const Container = styled.div`
  display: flex;
`;

const Description = styled.div`
  flex: 0;
`;

const PersonDetails = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
`;

const Links = styled.div`
  display: flex;

  a {
    margin-right: 12px;
  }
`;

export default ({ data }) => {
  const person = data.person;
  return (
    <Layout description={person.fields.descriptionFormatted}>
      <Page title={person.name} headTitle={person.name}>
        <Container>
          {person.image && (
            <CircleImage
              src={person.image.publicURL}
              alt={person.name}
              width="100px"
              height="100px"
            />
          )}
          <PersonDetails>
            <Description
              dangerouslySetInnerHTML={{
                __html: person.fields.descriptionFormatted,
              }}
            />
            <Links>
              {person.links &&
                person.links.map(link => (
                  <a
                    href={link.url}
                    target="
      _blank"
                    rel="noopener"
                    key={link.url}
                  >
                    <img
                      title={link.linkType.name}
                      alt={link.linkType.name}
                      src={link.linkType.image.publicURL}
                      width="20px"
                      height="20px"
                    />
                  </a>
                ))}
            </Links>
          </PersonDetails>
        </Container>
        {person.podcasts.length > 0 && (
          <PodcastListing podcasts={person.podcasts} />
        )}
        {person.episodes.length > 0 && (
          <EpisodeListingShort episodes={person.episodes} />
        )}
      </Page>
    </Layout>
  );
};

export const query = graphql`
  query PersonQuery($id: String!) {
    person(id: { eq: $id }) {
      name
      image {
        publicURL
      }
      fields {
        descriptionFormatted
      }
      links {
        url
        linkType {
          name
          image {
            publicURL
          }
        }
      }
      podcasts {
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
        }
      }
      episodes {
        id
        name
        publicationDate
        fields {
          path
        }
        podcast {
          name
          image {
            publicURL
          }
        }
      }
    }
  }
`;
