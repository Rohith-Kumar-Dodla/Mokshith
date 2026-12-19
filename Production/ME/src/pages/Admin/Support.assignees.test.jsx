import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import Support from './Support';
import { MemoryRouter } from 'react-router-dom';
import supportService from '../../services/supportService';

vi.mock('../../services/supportService', () => ({
  default: {
    getAllTickets: vi.fn(), getTicketById: vi.fn(), getAssignableAdmins: vi.fn(), assignTicket: vi.fn(),
  },
}));

const ticket = { _id: 'fixture', subject: 'Fixture ticket', status: 'OPEN', messages: [] };
beforeEach(() => {
  vi.resetAllMocks();
  supportService.getAllTickets.mockResolvedValue({ tickets: [ticket] });
  supportService.getTicketById.mockResolvedValue(ticket);
});

async function showTicket() {
  render(<MemoryRouter><Support /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: /fixture ticket/i }));
}

it('assigns a listed staff member through the existing ticket action', async () => {
  const assignee = { _id: 'staff', name: 'Fixture Staff', role: 'ADMIN' };
  supportService.getAssignableAdmins.mockResolvedValue([assignee]);
  supportService.assignTicket.mockResolvedValue({ ...ticket, assignedAdmin: assignee });
  await showTicket();
  fireEvent.change(await screen.findByRole('combobox', { name: 'Assign support ticket' }), { target: { value: assignee._id } });
  expect(await screen.findByText('Fixture Staff')).toBeInTheDocument();
  expect(supportService.assignTicket).toHaveBeenCalledWith(ticket._id, assignee._id);
});

it('shows an empty assignee list as a legitimate result', async () => {
  supportService.getAssignableAdmins.mockResolvedValue([]);
  await showTicket();
  expect(await screen.findByText('No eligible assignees.')).toBeInTheDocument();
});

it('shows denied assignee access separately from an empty list', async () => {
  supportService.getAssignableAdmins.mockRejectedValue({ response: { status: 403 } });
  await showTicket();
  expect(await screen.findByRole('alert')).toHaveTextContent(/permission/i);
  expect(screen.queryByText('No eligible assignees.')).toBeNull();
});
