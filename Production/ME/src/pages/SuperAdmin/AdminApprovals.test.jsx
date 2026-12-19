import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import AdminApprovals from './AdminApprovals';
import adminApprovalService from '../../services/adminApprovalService';

vi.mock('../../services/adminApprovalService', () => ({
  default: {
    getPending: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn(),
  },
}));

describe('AdminApprovals page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders pending admins from API', async () => {
    adminApprovalService.getPending.mockResolvedValue({
      data: [
        {
          id: '1',
          name: 'Pending Admin',
          email: 'pending@example.com',
          mobile: '9876543210',
          status: 'PENDING',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });

    render(<AdminApprovals />);

    await waitFor(() => {
      expect(screen.getByText('Pending Admin')).toBeInTheDocument();
    });

    expect(screen.getByText('pending@example.com')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Review Request for Pending Admin/i }));
    const dialog = screen.getByRole('dialog', { name: 'Review Request' });
    expect(within(dialog).getByRole('button', { name: 'Approve' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Reject' })).toBeInTheDocument();
  });

  it('shows empty state when no pending admins exist', async () => {
    adminApprovalService.getPending.mockResolvedValue({ data: [] });

    render(<AdminApprovals />);

    await waitFor(() => {
      expect(screen.getByText('No pending approval requests.')).toBeInTheDocument();
    });
  });
});
