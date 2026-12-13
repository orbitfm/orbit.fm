import React from 'react';
import { Provider } from 'react-redux';

import createStore from './src/state/createStore';
import GlobalStyles from './src/utils/global-styles';

const ConnectedAudioPlayer = require('./src/components/ConnectedAudioPlayer')
  .default;

const store = createStore();

export const wrapRootElement = ({ element }) => {
  const ConnectedRootElement = (
    <Provider store={store}>
      <GlobalStyles />
      {element}
    </Provider>
  );

  return ConnectedRootElement;
};

export const wrapPageElement = ({ element, props }) => (
  <div>
    {element}
    <ConnectedAudioPlayer />
  </div>
);
