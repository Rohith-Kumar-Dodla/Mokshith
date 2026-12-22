import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import DeleteRequests from './DeleteRequests';
import superAdminService from '../../services/superAdminService';

vi.mock('../../services/superAdminService', () => ({ default: { getDeleteRequests: vi.fn() } }));

beforeEach(() => vi.resetAllMocks());
const row = (label, extra = {}) => ({
  _id: label, entityType: 'PRODUCT', entityDisplay: label, status: 'PENDING',
  requester: { name: 'Fixture', role: 'ADMIN' }, createdAt: '2026-01-01',
  ...extra,
});

it('pages through the review queue, preserves claimed states and resets when filtered', async () => {
  superAdminService.getDeleteRequests.mockImplementation(async ({ status, page }) => ({
    data: {
      requests: status === 'STALE' ? [] : page === 1 ? [row('First target')] : [
        row('Second target', { decisionClaimedAt: '2026-01-01', executionResult: { reconciliationRequired: true } }),
      ],
      pagination: { pages: status === 'STALE' ? 0 : 2 },
    },
  }));
  render(<MemoryRouter><DeleteRequests /></MemoryRouter>);
  await screen.findByRole('button', { name: 'Review First target' });
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByRole('button', { name: 'Review Second target' });
  expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  expect(screen.getByText('Needs reconciliation')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();
  fireEvent.change(screen.getByRole('combobox', { name: 'Request status' }), { target: { value: 'STALE' } });
  await screen.findByText('No delete requests found.');
  expect(superAdminService.getDeleteRequests).toHaveBeenLastCalledWith({ status: 'STALE', page: 1, limit: 10, entityType: undefined });
  expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
});
