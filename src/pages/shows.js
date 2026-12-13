import React from 'react';
import styled from '@emotion/styled';
import { graphql, Link } from 'gatsby';
import { GatsbyImage } from 'gatsby-plugin-image';

import Layout from '../components/Layout';
import Page from '../components/Page';

const Listing = styled.ul`
  list-style: none;
`;

const Item = styled.li`
  display: flex;
  margin-bottom: 20px;
  @media (max-width: 700px) {
    flex-direction: column;
  }
`;

const ImageContainer = styled.div`
  width: 100%;
  max-width: 150px;
  margin: 0 20px 20px 0;
`;

const Shows = ({ data }) => (
  <Layout>
    <Page title="Shows" headTitle="Shows">
      <Listing>
        {data.allPodcast.edges.map(({ node }) => (
          <Item key={node.id}>
            <ImageContainer>
              <Link to={`/${node.fields.slug}`}>
                <GatsbyImage
                  image={node.image.childImageSharp.gatsbyImageData}
                  alt=""
                />
              </Link>
            </ImageContainer>
            <div>
              <Link to={`/${node.fields.slug}`}>
                <h2>{node.name}</h2>
              </Link>
              <p>{node.description}</p>
            </div>
          </Item>
        ))}
      </Listing>
    </Page>
  </Layout>
);

export default Shows;

export const query = graphql`
  query ShowsQuery {
    allPodcast(filter: { active: { eq: true } }, sort: { order: ASC }) {
      edges {
        node {
          id
          name
          image {
            childImageSharp {
              gatsbyImageData(
                layout: FULL_WIDTH
                placeholder: BLURRED
                breakpoints: [38, 75, 150, 225, 300]
                sizes: "(max-width: 150px) 100vw, 150px"
              )
            }
          }
          description
          fields {
            slug
          }
        }
      }
    }
  }
`;
