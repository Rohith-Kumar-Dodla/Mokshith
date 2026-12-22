import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import cartService from '../services/cartService';
import { mapBackendCart } from '../utils/cartMapper';
import { calculateCartTotals } from '../utils/pricingCalculator';

import { unwrapApiData, getUserFacingErrorMessage } from '../utils/apiResponse';

export const CART_UPDATED_EVENT = 'mokshith:cart-updated';
export const CART_ITEM_ADDED_EVENT = 'dailydropp:cart-item-added';

function extractCartPayload(response) {
  return unwrapApiData(response);
}

function emitCartUpdated() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(CART_UPDATED_EVENT));
}

export function useCart({ autoLoad = true } = {}) {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const addInFlightRef = useRef(false);
  const skipReloadRef = useRef(false);
  const loadVersion = useRef(0);

  const applyCartResponse = useCallback((response) => {
    const mappedCart = mapBackendCart(extractCartPayload(response));
    setCart(mappedCart);
    return mappedCart;
  }, []);

  const applyMutation = useCallback((response) => {
    loadVersion.current += 1;
    setLoading(false);
    return applyCartResponse(response);
  }, [applyCartResponse]);

  const loadCart = useCallback(async () => {
    const version = ++loadVersion.current;
    setLoading(true);
    setError(null);

    try {
      const response = await cartService.getCart();
      return version === loadVersion.current ? applyCartResponse(response) : null;
    } catch (loadError) {
      if (version !== loadVersion.current) return null;
      setCart(mapBackendCart(null));
      setError(
        getUserFacingErrorMessage(loadError, 'Failed to load cart')
      );
      return mapBackendCart(null);
    } finally {
      if (version === loadVersion.current) setLoading(false);
    }
  }, [applyCartResponse]);

  useEffect(() => {
    if (autoLoad) {
      loadCart();
    }
  }, [autoLoad, loadCart]);

  useEffect(() => {
    if (!autoLoad) return undefined;

    const onCartUpdated = () => {
      if (skipReloadRef.current) {
        skipReloadRef.current = false;
        return;
      }
      loadCart();
    };

    window.addEventListener(CART_UPDATED_EVENT, onCartUpdated);
    return () => window.removeEventListener(CART_UPDATED_EVENT, onCartUpdated);
  }, [autoLoad, loadCart]);

  const addToCart = useCallback(
    async (productId, quantity) => {
      if (addInFlightRef.current) {
        return;
      }
      addInFlightRef.current = true;
      setActionLoading(true);
      setError(null);

      try {
        const response = await cartService.addToCart(productId, quantity);
        const mappedCart = applyMutation(response);
        skipReloadRef.current = true;
        emitCartUpdated();
        window.dispatchEvent(new CustomEvent(CART_ITEM_ADDED_EVENT, { detail: { productId } }));
        return mappedCart;
      } catch (addError) {
        const message =
          getUserFacingErrorMessage(addError, 'Failed to add item to cart');
        setError(message);
        throw new Error(message);
      } finally {
        addInFlightRef.current = false;
        setActionLoading(false);
      }
    },
    [applyMutation]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      setActionLoading(true);
      setError(null);

      try {
        const response = await cartService.removeFromCart(productId);
        const mappedCart = applyMutation(response);
        skipReloadRef.current = true;
        emitCartUpdated();
        return mappedCart;
      } catch (removeError) {
        const message =
          getUserFacingErrorMessage(removeError, 'Failed to remove item from cart');
        setError(message);
        throw new Error(message);
      } finally {
        setActionLoading(false);
      }
    },
    [applyMutation]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      setActionLoading(true);
      setError(null);
      try {
        const response = await cartService.updateQuantity(productId, quantity);
        const mappedCart = applyMutation(response);
        skipReloadRef.current = true;
        emitCartUpdated();
        return mappedCart;
      } catch (updateError) {
        const message = getUserFacingErrorMessage(updateError, 'Failed to update cart quantity');
        setError(message);
        throw new Error(message);
      } finally {
        setActionLoading(false);
      }
    },
    [applyMutation]
  );

  const cartItems = useMemo(() => cart?.items ?? [], [cart]);

  const totals = useMemo(() => {
    if (cart?.pricing) {
      return {
        subtotal: Number(cart.pricing.discountedSubtotal ?? 0),
        originalSubtotal: Number(cart.pricing.subtotal ?? 0),
        discountedSubtotal: Number(cart.pricing.discountedSubtotal ?? 0),
        bulkDiscount: Number(cart.pricing.bulkDiscountAmount ?? cartItems.reduce((sum, item) => sum + Number(item.bulkDiscountAmount ?? 0), 0)),
        specialDiscount: Number(cart.pricing.specialDiscountAmount ?? cartItems.reduce((sum, item) => sum + Number(item.specialDiscountAmount ?? 0), 0)),
        discount: Number(cart.pricing.discount ?? 0),
        tax: Number(cart.pricing.tax ?? 0),
        grandTotal: Number(cart.pricing.grandTotal ?? 0),
        itemCount: cartItems.length,
      };
    }
    return calculateCartTotals(cartItems);
  }, [cart, cartItems]);

  return {
    loading,
    actionLoading,
    error,
    cart,
    cartItems,
    subtotal: totals.subtotal,
    originalSubtotal: totals.originalSubtotal,
    discount: totals.discount,
    bulkDiscount: totals.bulkDiscount,
    specialDiscount: totals.specialDiscount ?? 0,
    tax: totals.tax,
    grandTotal: totals.grandTotal,
    itemCount: totals.itemCount,
    loadCart,
    addToCart,
    removeFromCart,
    updateQuantity,
  };
}

export default useCart;
