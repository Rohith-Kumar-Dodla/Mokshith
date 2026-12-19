import { useEffect, useMemo, useState } from 'react';
import { getUserFacingErrorMessage } from '../utils/apiResponse';
import pricingService from '../services/pricingService';
import { getMoqUnitPrice, resolveEffectiveUnitPrice } from '../utils/pricingCalculator';

export function useProductPricing(product, quantity) {
  const [quote, setQuote] = useState(null);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingError, setPricingError] = useState(null);
  const productId = product?.id || product?._id;
  const price = product?.price;
  const apiPricing = quote && quote.productId === productId && quote.quantity === quantity && quote.price === price
    ? quote.data : null;

  useEffect(() => {
    if (!price || !quantity || quantity <= 0) {
      setQuote(null);
      setPricingError(null);
      setPricingLoading(false);
      return undefined;
    }

    let cancelled = false;

    const fetchPricing = async () => {
      setPricingLoading(true);
      setPricingError(null);

      try {
        const response = await pricingService.calculatePrice({
          price,
          quantity,
          productId,
        });
        if (!cancelled) {
          setQuote({ productId, price, quantity, data: response.data ?? response });
        }
      } catch (error) {
        if (!cancelled) {
          setQuote(null);
          setPricingError(getUserFacingErrorMessage(error, 'Failed to calculate price'));
        }
      } finally {
        if (!cancelled) {
          setPricingLoading(false);
        }
      }
    };

    fetchPricing();

    return () => {
      cancelled = true;
    };
  }, [productId, price, quantity]);

  const pricing = useMemo(
    () => resolveEffectiveUnitPrice({ apiPricing, product, quantity }),
    [apiPricing, product, quantity]
  );

  const moqPricing = useMemo(
    () => getMoqUnitPrice(product),
    [product]
  );

  return {
    ...pricing,
    specialDiscountAmount: Number(apiPricing?.specialDiscountAmount || 0),
    bulkDiscountAmount: Number(apiPricing?.bulkDiscountAmount || 0),
    totalDiscount: Number(apiPricing?.totalDiscount ?? pricing.discount * quantity),
    specialPromotion: apiPricing?.specialPromotion || null,
    bulkPromotion: apiPricing?.bulkPromotion || null,
    bulkMinimumQuantity: apiPricing?.bulkMinimumQuantity || null,
    moqUnitPrice: moqPricing.unitPrice,
    pricingLoading,
    pricingError,
    apiPricing,
  };
}

export default useProductPricing;
