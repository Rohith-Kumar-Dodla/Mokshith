import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SupplierDetails from './SupplierDetails';
import superAdminService from '../../services/superAdminService';
import supplierAllocationService from '../../services/supplierAllocationService';

vi.mock('../../services/superAdminService', () => ({ default: {
  getSupplier: vi.fn(), updateSupplier: vi.fn(), getSupplierCategories: vi.fn(), getSupplierProducts: vi.fn(), getTransactions: vi.fn(),
} }));
vi.mock('../../services/supplierAllocationService', () => ({ default: { composeEmail: vi.fn() } }));

const renderPage = () => render(<MemoryRouter initialEntries={['/supplier-dashboard/suppliers/abc']}><Routes><Route path="/supplier-dashboard/suppliers/:supplierId" element={<SupplierDetails />} /></Routes></MemoryRouter>);

describe('Supplier Details', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders supplier summaries and scopes the five tabs to the same supplier', async () => {
    superAdminService.getSupplier.mockResolvedValue({ data: {
      _id: 'abc', supplierName: 'Sunrise Staples', companyName: 'Sunrise Pvt Ltd', status: 'ACTIVE',
      contactPerson: 'Asha', phone: '9876501234', email: 'asha@example.com', businessAddress: 'Hyderabad',
      catalogSummary: { categoryCount: 3, productCount: 2 },
      operationalSummary: { categoryCount: 1, pendingRequests: 1, completedRequests: 2 },
    } });
    superAdminService.getSupplierCategories.mockResolvedValue({ categories: [
      { _id: 'c1', categoryId: 'c1', name: 'Rice & Grains', productCount: 2, status: 'ACTIVE' },
    ] });
    superAdminService.getSupplierProducts.mockResolvedValue({ mappings: [
      { _id: 'm1', quantity: 3, currentSupplierPrice: 30, availabilityStatus: 'ACTIVE', product: { name: 'Rice', sku: 'MASTER-ABC', isActive: true } },
    ] });
    superAdminService.getTransactions.mockResolvedValue({ transactions: [{
      _id: 'r1', supplierOrderNumber: 'SO-1', supplier: { supplierName: 'Sunrise Staples', email: 'asha@example.com', phone: '9876501234' },
      order: { orderNumber: 'ORDER-1' }, status: 'ASSIGNED', amount: 90, verifiedReceiptValue: 0,
      payable: { eligible: false, amountMinor: 3000, items: [{ itemId: 'i1', acceptedQuantity: 1, unitPrice: 30, amountMinor: 3000 }] },
      items: [{ _id: 'i1', quantity: 3, unitSnapshot: 'kg', productNameSnapshot: 'Rice', unitSupplierPrice: 30 }],
    }] });
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Sunrise Staples' })).toBeInTheDocument();
    const tabs = within(screen.getByRole('navigation', { name: 'Supplier details' }));
    expect(tabs.getAllByRole('link')).toHaveLength(5);
    fireEvent.click(tabs.getByRole('link', { name: 'Categories' }));
    expect(await screen.findByText('Rice & Grains')).toBeInTheDocument();
    expect(superAdminService.getSupplierCategories).toHaveBeenCalledWith('abc', expect.objectContaining({ productLinkedOnly: true }));
    fireEvent.click(tabs.getByRole('link', { name: 'Products' }));
    expect(await screen.findByText('Rice')).toBeInTheDocument();
    expect(screen.queryByText('MASTER-ABC')).not.toBeInTheDocument();
    fireEvent.click(tabs.getByRole('link', { name: 'Requests' }));
    const request = await screen.findByRole('article');
    expect(within(request).getByText('3 kg')).toBeInTheDocument();
    fireEvent.click(within(request).getByRole('button', { name: /Send Order Request/ }));
    const modal = within(screen.getByRole('dialog'));
    expect(modal.getByText('9876501234')).toBeInTheDocument();
    supplierAllocationService.composeEmail.mockResolvedValue({
      emailUrl: 'mailto:asha@example.com?body=' + encodeURIComponent('Rice · 3 kg\nCustomer order: ORDER-1'),
    });
    fireEvent.click(modal.getByRole('button', { name: 'Prepare email draft' }));
    const href = decodeURIComponent((await modal.findByRole('link', { name: 'Compose email' })).getAttribute('href'));
    expect(supplierAllocationService.composeEmail).toHaveBeenCalledWith('r1');
    expect(href).toContain('mailto:asha@example.com?');
    expect(href).toContain('Rice · 3 kg');
    expect(href).toContain('Customer order: ORDER-1');
    fireEvent.click(modal.getByRole('button', { name: /close/i }));
    fireEvent.click(tabs.getByRole('link', { name: 'Payments' }));
    expect(await screen.findByText('Receiving in progress', { exact: false })).toBeInTheDocument();
    expect(within(screen.getByRole('article')).getByText(/Verified value/)).toHaveTextContent('₹30.00');
    expect(superAdminService.getTransactions).toHaveBeenLastCalledWith(expect.objectContaining({ supplier: 'abc' }));
    fireEvent.click(tabs.getByRole('link', { name: 'Overview' }));
    expect(screen.getByRole('heading', { name: 'Sunrise Staples' })).toBeInTheDocument();
    expect(superAdminService.getSupplier).toHaveBeenCalledWith('abc');
  });

  it('renders a deterministic API error state', async () => {
    superAdminService.getSupplier.mockRejectedValue({ response: { status: 404, data: { message: 'Supplier not found' } } });
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Supplier not found');
    expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
  });

  it('edits supplier information through the existing update API', async () => {
    superAdminService.getSupplier.mockResolvedValue({ data: { _id: 'abc', supplierName: 'Sunrise Staples', companyName: 'Sunrise Pvt Ltd', status: 'ACTIVE', contactPerson: 'Asha', phone: '9876501234', email: 'asha@example.com', businessAddress: 'Hyderabad', catalogSummary: {}, categories: [] } });
    superAdminService.updateSupplier.mockResolvedValue({ data: {} });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Edit/i }));
    fireEvent.change(screen.getByLabelText('Contact person'), { target: { value: 'Anita' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    await waitFor(() => expect(superAdminService.updateSupplier).toHaveBeenCalledWith('abc', expect.objectContaining({ contactPerson: 'Anita', phone: '9876501234' })));
  });

  it('validates supplier phone before submission', async () => {
    superAdminService.getSupplier.mockResolvedValue({ data: { _id: 'abc', supplierName: 'Sunrise Staples', companyName: 'Sunrise Pvt Ltd', status: 'ACTIVE', phone: '9876501234', catalogSummary: {}, categories: [] } });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Edit/i }));
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('exactly 10 digits');
    expect(superAdminService.updateSupplier).not.toHaveBeenCalled();
  });
});
