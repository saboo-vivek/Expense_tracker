import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import axios from 'axios';
import store from './reduxComp/store';
import EasyKhataLogo from './common/EasyKhataLogo';
import AnalyticsPage from './analytics/AnalyticsPage';
import SettingsPage from './settings/SettingsPage';
import VantageLayout from './layout/VantageLayout';
import Home from './home/home';
import Forget from './forget/forget';

let mockContextValue = {
  isPro: false,
  membershipLoading: false,
  userProfile: {
    id: 'user_123',
    name: 'Test Explorer',
    email: 'explorer@easykhata.local',
    ispremiumuser: false,
    subscriptionStatus: 'FREE',
  },
  paymentState: { status: 'idle', message: '' },
  handlePremium: jest.fn(),
  clearPaymentState: jest.fn(),
  clearMembership: jest.fn(),
  categories: ['Food', 'Travel'],
};

jest.mock('./reduxComp/ExpenseContext', () => ({
  useExpenseContext: () => mockContextValue,
  ExpenseProvider: ({ children }) => <div>{children}</div>,
}));

const setNativeValue = (el, val) => {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set;
  setter.call(el, val);
  el.dispatchEvent(new Event('input', { bubbles: true }));
};

describe('EasyKhata Pro Membership, Branding, Password & Support UI', () => {
  let container = null;
  let root = null;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    sessionStorage.setItem(
      'token',
      'header.' + btoa(JSON.stringify({ _id: 'user_123', name: 'Test Explorer', email: 'explorer@easykhata.local', ispremiumuser: false })) + '.sig'
    );
    jest.clearAllMocks();
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    container = null;
    sessionStorage.clear();
  });

  test('EasyKhataLogo renders full, icon, and golden Pro SVG variants', async () => {
    await act(async () => {
      root.render(<EasyKhataLogo variant="full" isPro={false} />);
    });
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.textContent).toContain('EASYKHATA');

    await act(async () => {
      root.render(<EasyKhataLogo variant="full" isPro={true} />);
    });
    expect(container.textContent).toContain('Pro Financial Ledger');

    await act(async () => {
      root.render(<EasyKhataLogo variant="icon" size={32} />);
    });
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.textContent).not.toContain('EASYKHATA');
  });

  test('Free user sees Upgrade to Pro button and no Pro badge; Pro user sees Pro badge and no Upgrade button', async () => {
    mockContextValue = {
      ...mockContextValue,
      isPro: false,
      paymentState: { status: 'idle', message: '' },
    };

    await act(async () => {
      root.render(
        <Provider store={store}>
          <VantageLayout>
            <div>Child Content</div>
          </VantageLayout>
        </Provider>
      );
    });

    expect(container.querySelector('[data-testid="upgrade-to-pro-btn"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="pro-membership-badge"]')).toBeNull();

    mockContextValue = {
      ...mockContextValue,
      isPro: true,
      userProfile: {
        ...mockContextValue.userProfile,
        ispremiumuser: true,
        subscriptionStatus: 'PRO',
      },
      paymentState: { status: 'success', message: 'Payment verified! Pro membership is now active.' },
    };

    await act(async () => {
      root.render(
        <Provider store={store}>
          <VantageLayout>
            <div>Child Content</div>
          </VantageLayout>
        </Provider>
      );
    });

    expect(container.querySelector('[data-testid="upgrade-to-pro-btn"]')).toBeNull();
    expect(container.querySelector('[data-testid="pro-membership-badge"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="payment-status-banner"]').textContent).toContain('Payment verified');
  });

  test('AnalyticsPage locks Free users behind Pro gate and unlocks for Pro users', async () => {
    mockContextValue = { ...mockContextValue, isPro: false, membershipLoading: false };

    await act(async () => {
      root.render(
        <Provider store={store}>
          <AnalyticsPage />
        </Provider>
      );
    });

    expect(container.querySelector('[data-testid="analytics-pro-gate"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="analytics-unlocked-view"]')).toBeNull();

    mockContextValue = { ...mockContextValue, isPro: true, membershipLoading: false };

    await act(async () => {
      root.render(
        <Provider store={store}>
          <AnalyticsPage />
        </Provider>
      );
    });

    expect(container.querySelector('[data-testid="analytics-pro-gate"]')).toBeNull();
    expect(container.querySelector('[data-testid="analytics-unlocked-view"]')).not.toBeNull();
  });

  test('SettingsPage has only one Upgrade CTA in Pro card, submits Contact Us, and submits Reset Password', async () => {
    mockContextValue = {
      ...mockContextValue,
      isPro: false,
      userProfile: {
        id: 'user_123',
        name: 'Test Explorer',
        email: 'explorer@easykhata.local',
        ispremiumuser: false,
        subscriptionStatus: 'FREE',
      },
    };

    axios.get.mockResolvedValue({ data: { orders: [] } });
    axios.post.mockResolvedValue({ data: { success: true, message: 'Operation completed successfully.' } });

    await act(async () => {
      root.render(
        <Provider store={store}>
          <SettingsPage />
        </Provider>
      );
    });

    // Profile/Account section must NOT have Upgrade button; Pro Benefits card has the single Upgrade button
    const accountSection = container.querySelector('[data-testid="settings-account-section"]');
    const benefitsSection = container.querySelector('[data-testid="settings-benefits-section"]');
    expect(accountSection.querySelector('[data-testid="settings-upgrade-btn"]')).toBeNull();
    expect(benefitsSection.querySelector('[data-testid="settings-upgrade-btn"]')).not.toBeNull();

    // Contact Us form validation & submission
    const supportForm = container.querySelector('[data-testid="settings-support-section"] form');
    await act(async () => {
      supportForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(container.querySelector('[data-testid="support-feedback-banner"]').textContent).toContain('subject');

    const supportInputs = supportForm.querySelectorAll('input');
    const supportTextarea = supportForm.querySelector('textarea');
    await act(async () => {
      setNativeValue(supportInputs[2], 'Analytics Enquiry');
      setNativeValue(supportTextarea, 'Need assistance checking my Pro transaction status.');
    });
    await act(async () => {
      supportForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(axios.post).toHaveBeenCalledTimes(1);

    // Reset Password form in Settings: mismatch validation then valid submission
    const securitySection = container.querySelector('[data-testid="settings-security-section"]');
    const pwForm = securitySection.querySelector('form');
    const pwInputs = pwForm.querySelectorAll('input');
    await act(async () => {
      setNativeValue(pwInputs[0], 'oldpass123');
      setNativeValue(pwInputs[1], 'newpass123');
      setNativeValue(pwInputs[2], 'mismatch123');
    });
    await act(async () => {
      pwForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(container.querySelector('[data-testid="password-feedback-banner"]').textContent).toContain('do not match');

    await act(async () => {
      setNativeValue(pwInputs[2], 'newpass123');
    });
    await act(async () => {
      pwForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(axios.post).toHaveBeenCalledTimes(2);
    expect(container.querySelector('[data-testid="password-feedback-banner"]').textContent).toContain('Operation completed');
  });

  test('Forget component submits forgot password request and shows reset link banner', async () => {
    axios.post.mockResolvedValueOnce({
      data: { success: true, message: 'Password reset link generated.', resetPath: '/resetpassword/uuid-123' },
    });

    await act(async () => {
      root.render(<Forget />);
    });

    const emailInput = container.querySelector('#emailId');
    const form = container.querySelector('form');
    await act(async () => {
      setNativeValue(emailInput, 'explorer@easykhata.local');
    });
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-testid="forgot-success-banner"]').textContent).toContain('Password reset link generated');
  });

  test('Home Dashboard blurs & locks Daily Spending Trajectory and Category Distribution for Free users, and unlocks for Pro users', async () => {
    axios.get.mockResolvedValue({ data: [] });
    mockContextValue = { ...mockContextValue, isPro: false, membershipLoading: false };

    await act(async () => {
      root.render(
        <Provider store={store}>
          <Home />
        </Provider>
      );
    });

    expect(container.querySelector('[data-testid="locked-dashboard-trend"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="locked-dashboard-donut"]')).not.toBeNull();

    mockContextValue = { ...mockContextValue, isPro: true, membershipLoading: false };

    await act(async () => {
      root.render(
        <Provider store={store}>
          <Home />
        </Provider>
      );
    });

    expect(container.querySelector('[data-testid="locked-dashboard-trend"]')).toBeNull();
    expect(container.querySelector('[data-testid="locked-dashboard-donut"]')).toBeNull();
  });
});
