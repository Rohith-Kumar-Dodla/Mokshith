import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import InvoiceDetails from './InvoiceDetails';
import { invoicePaymentStatus } from '../../utils/invoiceDisplay';
import invoiceService from '../../services/invoiceService';
import orderService from '../../services/orderService';

vi.mock('../../services/invoiceService', () => ({ default: { getInvoiceByOrderId: vi.fn() } }));
vi.mock('../../services/orderService', () => ({ default: { downloadInvoice: vi.fn() } }));

const orderId = '507f1f77bcf86cd799439011';
const show = () => render(
  <MemoryRouter initialEntries={[`/vendor/invoices/${orderId}`]}>
    <Routes><Route path="/vendor/invoices/:orderId" element={<InvoiceDetails />} /></Routes>
  </MemoryRouter>,
);

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

it('loads a direct order-keyed URL and prepares an authorized PDF for preview and download', async () => {
  invoiceService.getInvoiceByOrderId.mockResolvedValue({ success: true, data: {
    invoiceNumber: 'INV-123', orderId, paymentStatus: 'REFUNDED', amount: 100, taxAmount: 18, totalAmount: 118, gst: 18,
  } });
  orderService.downloadInvoice.mockResolvedValue({ data: '%PDF fixture' });
  const createObjectURL = vi.fn(() => 'blob:http://fixture/invoice');
  const revokeObjectURL = vi.fn();
  class TestURL extends URL {}
  TestURL.createObjectURL = createObjectURL;
  TestURL.revokeObjectURL = revokeObjectURL;
  vi.stubGlobal('URL', TestURL);
  const view = show();
  await screen.findByRole('heading', { name: 'Invoice INV-123' });
  expect(invoiceService.getInvoiceByOrderId).toHaveBeenCalledWith(orderId);
  expect(screen.getByText('Refunded')).toBeInTheDocument();
  expect(screen.getByText('GST (18%)')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: orderId })).toHaveAttribute('href', `/vendor/orders/${orderId}`);
  fireEvent.click(screen.getByRole('button', { name: 'Get invoice PDF' }));
  expect(await screen.findByRole('link', { name: 'Preview PDF' })).toHaveAttribute('href', 'blob:http://fixture/invoice');
  expect(screen.getByRole('link', { name: 'Download PDF' })).toHaveAttribute('download', 'invoice-INV-123.pdf');
  expect(orderService.downloadInvoice).toHaveBeenCalledWith(orderId);
  view.unmount();
  expect(revokeObjectURL).toHaveBeenCalledWith('blob:http://fixture/invoice');
});

it.each([[403, /permission/i], [404, /find the requested/i]])('shows HTTP %s without exposing a PDF action', async (status, message) => {
  invoiceService.getInvoiceByOrderId.mockRejectedValue({ response: { status } });
  show();
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(screen.queryByRole('button', { name: 'Get invoice PDF' })).toBeNull();
});

it.each(['PENDING', 'PAID', 'FAILED', 'REJECTED', 'REFUNDED'])('preserves authoritative %s', status => {
  expect(invoicePaymentStatus({ orderId: { _id: orderId, paymentStatus: status } })).toBe(status.toLowerCase());
});

it('uses unknown for a bare or missing order reference', () => {
  expect(invoicePaymentStatus({ orderId })).toBe('unknown');
  expect(invoicePaymentStatus({ orderId: null })).toBe('unknown');
});
