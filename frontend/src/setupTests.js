import React from 'react';

// Tell React 18/19 test environment that act(...) is supported
global.IS_REACT_ACT_ENVIRONMENT = true;

// Custom jest matchers for DOM nodes
try {
  require('@testing-library/jest-dom');
} catch (e) {
  if (typeof expect !== 'undefined' && expect.extend) {
    expect.extend({
      toBeInTheDocument(received) {
        const pass = received !== null && received !== undefined;
        return {
          pass,
          message: () => `expected element ${pass ? 'not ' : ''}to be in document`,
        };
      },
      toHaveTextContent(received, expected) {
        const text = received ? received.textContent || '' : '';
        const pass = typeof expected === 'string' ? text.includes(expected) : expected.test(text);
        return {
          pass,
          message: () => `expected text "${text}" ${pass ? 'not ' : ''}to contain "${expected}"`,
        };
      },
    });
  }
}

// Global virtual mock for axios to prevent ESM syntax errors in Jest
jest.mock(
  'axios',
  () => ({
    get: jest.fn(() => Promise.resolve({ data: [] })),
    post: jest.fn(() => Promise.resolve({ data: {} })),
    put: jest.fn(() => Promise.resolve({ data: {} })),
    delete: jest.fn(() => Promise.resolve({ data: {} })),
    create: jest.fn(function () {
      return this;
    }),
  }),
  { virtual: true }
);

// Global virtual mock for react-router-dom in Jest test environment
jest.mock(
  'react-router-dom',
  () => ({
    BrowserRouter: ({ children }) => <div data-testid="router-root">{children}</div>,
    Routes: ({ children }) => <div data-testid="routes-root">{children}</div>,
    Route: ({ element }) => element || null,
    Navigate: ({ to }) => <div data-testid="navigate-mock" data-to={to}>Redirecting to {to}</div>,
    useLocation: () => ({ pathname: '/login' }),
    useNavigate: () => jest.fn(),
    useParams: () => ({ uuid: 'test-uuid-param' }),
    Link: ({ children, to, className }) => <a href={to} className={className}>{children}</a>,
    NavLink: ({ children, to, className }) => (
      <a href={to} className={typeof className === 'function' ? className({ isActive: false }) : className}>
        {children}
      </a>
    ),
  }),
  { virtual: true }
);
