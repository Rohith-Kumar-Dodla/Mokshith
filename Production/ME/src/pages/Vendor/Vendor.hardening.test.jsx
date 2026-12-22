import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import VendorDashboard from './Dashboard';


import usePurchaseHistory from '../../hooks/usePurchaseHistory';
import { useHomepageCatalog, useBuyAgain } from './useHomepageShopping';
import useWishlist from '../../hooks/useWishlist';

import useCart from '../../hooks/useCart';
import useCategories from '../../hooks/useCategories';


vi.mock('../../hooks/usePurchaseHistory');
vi.mock('./useHomepageShopping');
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: true, role: 'vendor', loading: false, user: { _id: 'vendor-1' } }) }));
vi.mock('../../hooks/useWishlist');

vi.mock('../../hooks/useCart');
vi.mock('../../hooks/useCategories');

describe('Vendor Dashboard storefront', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCart.mockReturnValue({ addToCart: vi.fn() });
    useCategories.mockReturnValue({ categories: [] });
    useHomepageCatalog.mockReturnValue({ products: [], offers: [], loading: false, offersLoading: false });
    useBuyAgain.mockReturnValue({ products: [], loading: false });
    usePurchaseHistory.mockReturnValue({ orders: [], loading: false });
    useWishlist.mockReturnValue({ itemCount: 4 });
  });

  it('shows storefront sections and account links with existing order filters', async () => {
    render(
      <MemoryRouter>
        <VendorDashboard />
      </MemoryRouter>
    );

    expect(screen.getAllByRole('heading', { level: 2 }).slice(0, 5).map(heading => heading.textContent)).toEqual(['Browse Categories', 'Explore Products', 'Best Deals on Bulk Orders', 'Your Active Orders', 'Buy Again']);
    expect(screen.getByText('No active orders')).toBeVisible();
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /View Total Orders/i })).toHaveAttribute('href', '/vendor/orders');
    });
    expect(screen.getByRole('link', { name: /View Delivered Orders/i })).toHaveAttribute(
      'href',
      '/vendor/orders?status=delivered'
    );
    expect(screen.getByRole('link', { name: /View Pending Orders/i })).toHaveAttribute(
      'href',
      '/vendor/orders?status=pending'
    );
    expect(screen.getByRole('link', { name: /View Wishlist Products/i })).toHaveAttribute(
      'href',
      '/vendor/wishlist'
    );
  });
});
