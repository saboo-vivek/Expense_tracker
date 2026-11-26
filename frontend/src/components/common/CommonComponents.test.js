import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { LoadingSkeleton, CardSkeleton } from './LoadingSkeleton';
import { EmptyState } from './EmptyState';

describe('Vantage Common UI Components', () => {
  let container = null;
  let root = null;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    container = null;
  });

  test('LoadingSkeleton renders configured number of lines', async () => {
    await act(async () => {
      root.render(<LoadingSkeleton lines={4} height="24px" />);
    });
    const lines = container.querySelectorAll('.vantage-skeleton-line');
    expect(lines.length).toBe(4);
  });

  test('CardSkeleton renders container structure', async () => {
    await act(async () => {
      root.render(<CardSkeleton />);
    });
    const card = container.querySelector('.vantage-card-skeleton');
    expect(card).not.toBeNull();
  });

  test('EmptyState renders title, description, and handles action clicks', async () => {
    let clicked = false;
    await act(async () => {
      root.render(
        <EmptyState
          title="No Transactions"
          description="You have no expenses recorded."
          actionText="Add Now"
          onAction={() => {
            clicked = true;
          }}
        />
      );
    });

    expect(container.textContent).toContain('No Transactions');
    expect(container.textContent).toContain('You have no expenses recorded.');
    
    const button = container.querySelector('.vantage-empty-state-action');
    expect(button).not.toBeNull();
    expect(button.textContent).toBe('Add Now');

    act(() => {
      button.click();
    });
    expect(clicked).toBe(true);
  });
});
