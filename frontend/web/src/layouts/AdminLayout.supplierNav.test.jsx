import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { mockMatchMedia } from '../../tests/utils/testHelpers';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Admin', email: 'admin@mokshith.com' },
    logout: vi.fn(),
  }),
}));

vi.mock('../hooks/useNotifications', () => ({
  default: () => ({ notifications: [], unreadCount: 0 }),
}));

vi.mock('../components/admin/NotificationDrawer', () => ({
  default: () => null,
}));

describe('Admin layout supplier nav isolation', () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  it('does not expose Super Admin supplier navigation', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route path="/admin/*" element={<AdminLayout />}>
            <Route path="dashboard" element={<div>Admin Dashboard</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByRole('link', { name: /^Suppliers$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Compare Suppliers/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Procurement$/i })).not.toBeInTheDocument();
    const sidebar = screen.getByRole('navigation', { name: 'Portal sections' });
    expect(sidebar.querySelector('a[href="/admin/notifications"]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByRole('link', { name: 'View all notifications' })).toHaveAttribute('href', '/admin/notifications');
    expect(sidebar.querySelector('a[href="/admin/settings"]')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Profile menu' })).toBeInTheDocument();
  });
});
