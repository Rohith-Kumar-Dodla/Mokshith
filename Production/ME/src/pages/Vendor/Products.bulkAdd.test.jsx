import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Products from './Products';
import useVendorCatalog from '../../hooks/useVendorCatalog';
import useCart from '../../hooks/useCart';
import useWishlist from '../../hooks/useWishlist';
import useCategories from '../../hooks/useCategories';

vi.mock('../../hooks/useVendorCatalog');
vi.mock('../../hooks/useCart');
vi.mock('../../hooks/useWishlist');
vi.mock('../../hooks/useCategories');

const rice = { id: 'rice', name: 'Rice', price: 100, minimumOrderQuantity: 5, stock: 30, status: 'active', category: 'Grains' };

describe('Vendor product card purchasing', () => {
  const addToCart = vi.fn();
  const addToWishlist = vi.fn();
  beforeEach(() => {
    vi.resetAllMocks();
    useVendorCatalog.mockReturnValue({ products: [rice], loading: false, facets: {}, total: 1 });
    useCart.mockReturnValue({ addToCart });
    useWishlist.mockReturnValue({ wishlistItems: [], addToWishlist });
    useCategories.mockReturnValue({ categories: [] });
  });

  it('shows Like and Add without the removed selection checkbox and submits the MOQ', async () => {
    addToCart.mockResolvedValue({ items: [{ productId: 'rice', quantity: 5 }] });
    addToWishlist.mockResolvedValue({});
    render(<MemoryRouter><Products /></MemoryRouter>);
    expect(screen.queryByLabelText('Select Rice')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Wishlist: Rice' }));
    await waitFor(() => expect(addToWishlist).toHaveBeenCalledWith('rice'));
    fireEvent.click(screen.getByRole('button', { name: 'Add Rice to cart' }));
    await waitFor(() => expect(addToCart).toHaveBeenCalledWith('rice', 5));
    expect(await screen.findByText('Added to cart.')).toBeVisible();
  });

  it('does not report a successful add after a rejected cart mutation', async () => {
    addToCart.mockRejectedValue(new Error('Stock changed'));
    render(<MemoryRouter><Products /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Add Rice to cart' }));
    expect(await screen.findByText('Stock changed')).toBeVisible();
    expect(screen.queryByText('Added to cart.')).toBeNull();
  });
});
