import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'gatsby';
import { GatsbyImage } from 'gatsby-plugin-image';
import styled from '@emotion/styled';
import humanizeList from 'humanize-list';
import { DateTime } from 'luxon';

import * as COLORS from '../constants/colors';

const Container = styled.article`
  border-bottom: 1px solid ${COLORS.DIVIDER};
  margin-bottom: 40px;
  display: flex;
`;

const Image = styled.div`
  width: 20vw;
  max-width: 150px;
  margin-right: 20px;
`;

const EpisodeTitle = styled.h1`
  font-size: 1.3em;

  a {
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
  }
`;

const PodcastTitle = styled(Link)`
  font-size: 0.8em;
  color: rgba(255, 255, 255, 0.6);
`;

const EpisodeDate = styled.span`
  font-size: 0.8em;
  color: rgba(255, 255, 255, 0.6);
  :after {
    display: inline;
    content: '▪';
    margin: 0 5px;
  }
`;

const Details = styled.div`
  flex: 1;
`;

const EpisodeListing = ({
  episode,
  shortDescription,
  publicationDate,
  name,
  path,
  fluidImage,
  hosts,
  podcastName,
  podcastPath,
}) => (
  <Container>
    {fluidImage ? (
      <Image>
        <Link to={path}>
          <GatsbyImage image={fluidImage} alt={podcastName} />
        </Link>
      </Image>
    ) : (
      <div />
    )}
    <Details>
      <EpisodeDate>
        {DateTime.fromISO(publicationDate).toLocaleString()}
      </EpisodeDate>
      <PodcastTitle to={podcastPath}>{podcastName}</PodcastTitle>
      <EpisodeTitle>
        <Link to={path}>{name}</Link>
      </EpisodeTitle>
      {hosts && hosts.length > 0 && (
        <p>Hosts: {humanizeList(hosts, { oxfordComma: true })}</p>
      )}
      <p>{shortDescription}</p>
    </Details>
  </Container>
);

EpisodeListing.propTypes = {
  shortDescription: PropTypes.string.isRequired,
  publicationDate: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  path: PropTypes.string.isRequired,
  imageUrl: PropTypes.string,
  hosts: PropTypes.arrayOf(PropTypes.string),
  podcastName: PropTypes.string.isRequired,
  podcastPath: PropTypes.string.isRequired,
};

export default EpisodeListing;
