import React from 'react';
import PropTypes from 'prop-types';
import { StaticQuery, graphql, Link } from 'gatsby';
import styled from '@emotion/styled';
import Helmet from 'react-helmet';

const ListItem = styled.li`
  display: inline-block;
  margin: 0 1rem 0 0;
`;

const ListLink = props => (
  <ListItem>
    <Link to={props.to}>{props.children}</Link>
  </ListItem>
);

const TitleContainer = styled.div`
  margin: 0px auto;
  max-width: 1200px;
  padding: 1.45rem 1.0875rem;
  display: flex;
  justify-content: space-between;
`;

const Title = ({ title }) => (
  <TitleContainer>
    <h1>
      <Link
        to="/"
        style={{
          color: 'white',
          textDecoration: 'none',
        }}
      >
        {title}
      </Link>
    </h1>
    <ul>
      <ListLink to="/about/">About</ListLink>
      <ListLink to="/shows/">Shows</ListLink>
      <ListLink to="/sponsor/">Sponsor</ListLink>
    </ul>
  </TitleContainer>
);

const Header = ({ description }) => (
  <StaticQuery
    query={graphql`
      query LayoutQuery {
        site {
          siteMetadata {
            title
            description
          }
        }
      }
    `}
    render={data => (
      <div>
        <Helmet
          title={data.site.siteMetadata.title}
          meta={[
            {
              name: 'description',
              content: description || data.site.siteMetadata.description,
            },
            { name: 'keywords', content: 'orbit.fm, podcast, audio, radio' },
          ]}
        >
          <html lang="en" />
        </Helmet>
        <Title title={data.site.siteMetadata.title} />
      </div>
    )}
  />
);

const Layout = ({ children, description }) => (
  <div
    style={{
      height: '100%',
    }}
  >
    <Header description={description} />
    <div>{children}</div>
  </div>
);

Layout.propTypes = {
  children: PropTypes.node,
};

export default Layout;
