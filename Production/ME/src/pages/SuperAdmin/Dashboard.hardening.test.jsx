import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from './Dashboard';
import Platform from './Platform';
import FilterDropdown from '../../components/superadmin/FilterDropdown';
import superAdminService from '../../services/superAdminService';
import orderService from '../../services/orderService';

vi.mock('../../services/superAdminService', () => ({
  default: {
    getStats: vi.fn(),
    getMetrics: vi.fn(),
    getAuditLogs: vi.fn(),
    getSupplierAllocationMetrics: vi.fn(),
    getHealth: vi.fn(),
  },
}));

vi.mock('../../services/orderService', () => ({ default: { getAllOrders: vi.fn() } }));

vi.mock('../../hooks/useViewport', () => ({
  default: () => ({ isMobile: false, isTablet: false, isDesktop: true }),
}));

describe('Super Admin production hardening', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    superAdminService.getStats.mockResolvedValue({
      data: {
        admins: 2,
        vendors: 5,
        deliveryPartners: 3,
        products: 10,
        orders: 20,
        revenue: 1000,
        pendingApprovals: 1,
        users: 11,
      },
    });
    superAdminService.getMetrics.mockResolvedValue({
      data: {
        ordersToday: 4,
        revenueToday: 200,
        activeVendors: 5,
        pendingApprovals: 1,
        totalUsers: 11,
      },
    });
    superAdminService.getAuditLogs.mockResolvedValue({ data: [] });
    superAdminService.getSupplierAllocationMetrics.mockResolvedValue({ data: { pendingAllocation: 0 } });
    orderService.getAllOrders.mockResolvedValue({ data: { orders: [] } });
    superAdminService.getHealth.mockResolvedValue({
      status: 'degraded', uptime: 7200, timestamp: '2026-01-01T00:00:00.000Z',
      checks: { database: { status: 'healthy', latencyMs: 9 }, redis: { status: 'degraded' } },
    });
  });

  it('dashboard KPI cards link to role-specific user management tabs', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Admins' })).toHaveAttribute(
        'href',
        '/super-admin/user-management?tab=admins'
      );
    });

    expect(screen.getByRole('link', { name: 'Total Vendors' })).toHaveAttribute(
      'href',
      '/super-admin/user-management?tab=vendors'
    );
    expect(screen.getByRole('link', { name: 'Delivery partners' })).toHaveAttribute(
      'href',
      '/super-admin/user-management?tab=delivery'
    );
  });

  it('shows the dedicated Supplier Dashboard entry', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    const entry = await screen.findByRole('link', { name: /Supplier Dashboard/i });
    expect(entry).toHaveAttribute('href', '/supplier-dashboard');
    expect(entry).toHaveTextContent('Open Supplier Dashboard');
  });

  it('dashboard shows API error state', async () => {
    superAdminService.getStats.mockRejectedValue(new Error('stats failed'));

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/couldn't reach the server/i)).toBeInTheDocument();
    });
  });

  it('uses technical health and includes existing measured service latency', async () => {
    render(
      <MemoryRouter>
        <Platform />
      </MemoryRouter>
    );

    expect(await screen.findByText('9 ms')).toBeInTheDocument();
    expect(screen.getAllByText('Degraded')).toHaveLength(2);
    expect(screen.getByText('2h 0m')).toBeInTheDocument();
    expect(screen.queryByText('Total Vendors')).not.toBeInTheDocument();
  });

  it('shows an initial monitoring failure and preserves the last successful refresh', async () => {
    superAdminService.getHealth.mockRejectedValueOnce(new Error('endpoint timed out'));
    render(<Platform />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Monitoring data is currently unavailable');
    expect(screen.getByText('Monitoring unavailable')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByText('9 ms')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    superAdminService.getHealth.mockRejectedValueOnce(new Error('endpoint timed out'));
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Showing the last successful check');
    expect(screen.getByText('Stale')).toBeInTheDocument();
    expect(screen.getByText('9 ms')).toBeInTheDocument();
  });

  it('FilterDropdown applies, indicates active filter, and clears', () => {
    const onSelect = vi.fn();
    const onClear = vi.fn();
    const { rerender } = render(
      <FilterDropdown
        label="Filter"
        options={[
          { label: 'All Status', value: 'all' },
          { label: 'Active', value: 'active' },
        ]}
        selected="all"
        onSelect={onSelect}
        onClear={onClear}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Filter/i }));
    fireEvent.click(screen.getByRole('option', { name: 'Active' }));
    expect(onSelect).toHaveBeenCalledWith('active');

    rerender(
      <FilterDropdown
        label="Filter"
        options={[
          { label: 'All Status', value: 'all' },
          { label: 'Active', value: 'active' },
        ]}
        selected="active"
        onSelect={onSelect}
        onClear={onClear}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Active/i }));
    fireEvent.click(screen.getByRole('button', { name: /Clear filter/i }));
    expect(onClear).toHaveBeenCalled();
  });
});
