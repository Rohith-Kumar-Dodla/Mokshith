import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboard from './Dashboard';
import Vendors from './Vendors';
import adminService from '../../services/adminService';


vi.mock('../../services/adminService', () => ({
  default: {
    getOperationsDashboard: vi.fn(),
    getUsers: vi.fn(),
    approveUser: vi.fn(),
    rejectUser: vi.fn(),
    updateUserStatus: vi.fn(),
  },
}));

vi.mock('../../services/settingsService', () => ({
  default: { getSettings: vi.fn().mockResolvedValue({}) },
}));

vi.mock('../../hooks/useNotifications', () => ({
  default: () => ({ notifications: [], unreadCount: 0 }),
}));

describe('Admin Dashboard KPI drill-down', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    adminService.getOperationsDashboard.mockResolvedValue({
      period: { start: '2026-11-20', end: '2026-11-26', today: '2026-11-26' },
      updatedAt: '2026-11-26T11:00:00Z',
      orderCount: 12, statuses: { PENDING: 4 }, methods: {}, payments: {}, orderValue: 4100,
      inventory: { low: 1 }, unassigned: 2, delivery: { REJECTED: 1 }, returns: {},
      trend: [], recent: [], changes: [],
    });
  });

  it('links operational Home KPIs to the canonical admin workflows', async () => {
    render(
      <MemoryRouter>
        <AdminDashboard />
      </MemoryRouter>
    );

    expect(await screen.findByRole('link', { name: 'Total orders' })).toHaveAttribute('href', '/admin/orders?startDate=2026-11-20&endDate=2026-11-26');
    expect(screen.getByRole('link', { name: /Pending Orders/i })).toHaveAttribute('href', '/admin/orders?startDate=2026-11-20&endDate=2026-11-26&status=PENDING');
    expect(screen.getByRole('link', { name: /Awaiting delivery assignment/i })).toHaveAttribute(
      'href',
      '/admin/orders?deliveryFilter=unassigned'
    );
    expect(screen.getByRole('link', { name: /Low Stock/i })).toHaveAttribute('href', '/admin/inventory?stock=low');
  });
});

describe('Admin dashboard error recovery', () => {
  it('retries a failed statistics request', async () => {
    adminService.getOperationsDashboard.mockRejectedValueOnce(new Error('offline'));
    render(<MemoryRouter><AdminDashboard /></MemoryRouter>);
    const retry = await screen.findByRole('button', { name: 'Retry' });
    fireEvent.click(retry);
    expect(await screen.findByRole('link', { name: 'Total orders' })).toBeInTheDocument();
  });
});

describe('Admin Vendors KPI filtering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    adminService.getUsers.mockResolvedValue({
      data: [
        { _id: '1', businessName: 'Active Shop', name: 'Owner Active', status: 'ACTIVE', mobile: '9999999999' },
        { _id: '2', businessName: 'Pending Shop', name: 'Owner Pending', status: 'PENDING', mobile: '8888888888' },
        { _id: '3', businessName: 'Suspended Shop', name: 'Owner Suspended', status: 'SUSPENDED', mobile: '7777777777' },
      ],
    });
  });

  it('Total shows all vendors and Active filters to approved only', async () => {
    render(
      <MemoryRouter>
        <Vendors />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Active Shop')).toBeInTheDocument();
    });
    expect(screen.getByText('Pending Shop')).toBeInTheDocument();
    expect(screen.getByText('Suspended Shop')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Show Active Vendors/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Show Active Vendors/i })).toHaveAttribute('aria-pressed', 'true');
    });
    expect(screen.getByText('Active Shop')).toBeInTheDocument();
    expect(screen.queryByText('Pending Shop')).not.toBeInTheDocument();
    expect(screen.queryByText('Suspended Shop')).not.toBeInTheDocument();
  });
});
