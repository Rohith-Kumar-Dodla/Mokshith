import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Register from './Register';
import { AuthProvider } from '../../context/AuthContext';
import authService from '../../services/authService';

vi.mock('../../services/authService', () => ({
  default: { register: vi.fn(), getCurrentUser: vi.fn(), refreshToken: vi.fn() },
}));
vi.mock('./ApplicationContact', () => ({ default: () => null }));

const renderRegistration = () => render(<MemoryRouter><AuthProvider><Register /></AuthProvider></MemoryRouter>);
function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } });
}
function continueApplication() {
  fireEvent.click(screen.getByRole('button', { name: 'Continue', exact: true }));
}

describe('Vendor registration', () => {
  beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });

  it('validates account fields before advancing and supports password visibility', () => {
    renderRegistration();
    expect(screen.getByRole('heading', { name: 'Vendor registration' })).toBeVisible();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Business name', { exact: true })).not.toBeInTheDocument();
    continueApplication();
    expect(screen.getByText('Enter a valid email address.')).toBeVisible();
    fill('Password', 'VendorTest@935832');
    fireEvent.click(screen.getByRole('button', { name: 'Show password', exact: true }));
    expect(screen.getByLabelText('Password', { exact: true })).toHaveAttribute('type', 'text');
  });

  it('retains input across steps and submits only after review', async () => {
    authService.register.mockResolvedValue({ data: { user: { businessName: 'Acme Market', status: 'PENDING' },
      application: { reference: 'DD-VTEST1' } } });
    renderRegistration();
    fill('Full name', 'Business Owner');
    fill('Email address', 'buyer@example.com');
    fill('Mobile number', '9876543210');
    fill('Password', 'VendorTest@935832');
    fill('Confirm password', 'VendorTest@935832');
    continueApplication();
    expect(screen.getByRole('heading', { name: 'Business details' })).toBeVisible();
    fill('Business name', 'Acme Market');
    fill('Address Line 1', '123 Market Street');
    fill('Area', 'Central');
    fill('City', 'Hyderabad');
    fill('District', 'Hyderabad');
    fill('State', 'Telangana');
    fill('Pincode', '500001');
    fireEvent.click(screen.getByRole('button', { name: 'Back', exact: true }));
    expect(screen.getByLabelText('Full name')).toHaveValue('Business Owner');
    continueApplication();
    expect(screen.getByLabelText('Business name')).toHaveValue('Acme Market');
    continueApplication();
    expect(screen.getByRole('heading', { name: 'Review application' })).toBeVisible();
    expect(authService.register).not.toHaveBeenCalled();
    expect(screen.queryByDisplayValue('VendorTest@935832')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Submit application' }));
    expect(await screen.findByRole('heading', { name: 'Application submitted' })).toBeVisible();
    expect(screen.getByText('DD-VTEST1')).toBeVisible();
    expect(authService.register).toHaveBeenCalledWith(expect.objectContaining({ businessName: 'Acme Market', address: expect.objectContaining({ pincode: '500001' }) }));
    expect(authService.register.mock.calls[0][0]).not.toHaveProperty('role');
  });
});
