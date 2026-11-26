import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './components/reduxComp/store';
import App from './App';

describe('Vantage Expense Tracker App Shell', () => {
  let container = null;
  let root = null;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    container = null;
  });

  test('renders auth shell when unauthenticated', async () => {
    await act(async () => {
      root.render(
        <Provider store={store}>
          <App />
        </Provider>
      );
    });
    const shell = container.querySelector('.auth-shell');
    expect(shell).not.toBeNull();
  });
});
