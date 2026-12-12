import React from 'react';
import { Global, css } from '@emotion/react';

const styles = css`
  body {
    margin: 0;
    color: white;
    box-sizing: border-box;
    background: #333;
  }
  html {
    box-sizing: border-box;
  }
  * {
    box-sizing: inherit;
  }
  *:before {
    box-sizing: inherit;
  }
  *:after {
    box-sizing: inherit;
  }
`;

const GlobalStyles = () => <Global styles={styles} />;

export default GlobalStyles;
