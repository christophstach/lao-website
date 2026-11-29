import { render } from '@solidjs/web';

import { App } from './App';

import './styles/global.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Root mount node #root not found.');
}

render(() => <App />, root);
