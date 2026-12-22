import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ReceivingDetails } from './SupplierAllocationDetails';

describe('Product-wise warehouse receiving', () => {
  it('shows the outstanding supplier independently and enables assignment after complete receipt', () => {
    const product = { productId: 'rice', productName: 'Rice', unit: 'kg', orderedQuantity: 10, allocatedQuantity: 10, allocations: [] };
    const request = (name, receivedQuantity) => ({
      _id: name, supplierOrderNumber: name, supplierId: { supplierName: name }, status: 'COLLECTED',
      items: [{ _id: name + '-rice', productId: 'rice', quantity: 5, receivedQuantity, unitSnapshot: 'kg' }],
      receiptHistory: [],
    });
    const first = request('Supplier A', 5);
    const second = request('Supplier B', 4);
    const workspace = { orderNumber: 'DD-125', canProcure: true, items: [product], requests: [first, second],
      receiving: { totalRequired: 10, totalReceived: 9, fullyReceived: false, eligible: false } };
    const openDialog = vi.fn();
    const view = (data) => <MemoryRouter><ReceivingDetails workspace={data} staffCanReceive openDialog={openDialog} orderPath="/admin/orders" /></MemoryRouter>;
    const { rerender } = render(view(workspace));
    expect(screen.getByText('5/5 kg Received')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Supplier B receiving progress' })).toHaveAttribute('value', '4');
    expect(screen.queryByRole('button', { name: 'Record receipt for Supplier A' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Record receipt for Supplier B' }));
    expect(openDialog).toHaveBeenCalledWith(expect.objectContaining({ request: second, item: second.items[0] }));
    expect(screen.queryByText('Procurement Received Successfully')).toBeNull();
    rerender(view({ ...workspace, requests: [first, request('Supplier B', 5)],
      receiving: { totalRequired: 10, totalReceived: 10, fullyReceived: true, eligible: true } }));
    expect(screen.getByText('Procurement Received Successfully')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open order for delivery assignment' })).toBeInTheDocument();
  });
});
