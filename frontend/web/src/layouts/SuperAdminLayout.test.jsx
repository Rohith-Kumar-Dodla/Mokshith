import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SuperAdminLayout from './SuperAdminLayout';
import { mockMatchMedia } from '../../tests/utils/testHelpers';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Super Admin', email: 'superadmin@mokshith.com' },
    role: 'super-admin',
    isAuthenticated: true,
    logout: vi.fn(),
  }),
}));

vi.mock('../hooks/useNotifications', () => ({
  default: () => ({ notifications: [], unreadCount: 0 }),
}));

vi.mock('../components/superadmin/NotificationDrawer', () => ({
  default: () => null,
}));

describe('SuperAdminLayout', () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it('keeps sidebar logout available and opens the profile actions on demand', () => {
    render(
      <MemoryRouter initialEntries={['/super-admin/dashboard']}>
        <Routes>
          <Route path="/super-admin/*" element={<SuperAdminLayout />}>
            <Route path="dashboard" element={<div>Dashboard Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryAllByRole('button', { name: /^Logout$/i })).toHaveLength(1);
    // User Management link should be in the sidebar menu
    expect(screen.getByRole('link', { name: /User Management/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Suppliers$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Supplier Allocation$/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Procurement$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Payment Verifications/i })).not.toBeInTheDocument();
    const nav = screen.getByRole('complementary', { name: 'Main navigation' });
    expect(within(nav).getByRole('link', { name: 'Open Supplier Dashboard' })).toHaveAttribute('href', '/supplier-dashboard');
    const profile = screen.getByRole('button', { name: 'Profile menu' });
    fireEvent.click(profile);
    expect(profile).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Personal Settings' })).toHaveAttribute('href', '/super-admin/settings');
    expect(screen.queryAllByRole('button', { name: /^Logout$/i })).toHaveLength(2);
    fireEvent.keyDown(profile, { key: 'Escape' });
    expect(screen.queryAllByRole('button', { name: /^Logout$/i })).toHaveLength(1);
  });
});
