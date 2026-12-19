import { useCallback, useEffect, useState } from 'react';
import productService from '../services/productService';
import { mapBackendProduct, mapBackendProducts } from '../utils/productMapper';
import { unwrapApiData, getUserFacingErrorMessage } from '../utils/apiResponse';

export function useProductDetails(productId) {
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProductDetails = useCallback(async (signal) => {
    if (!productId) {
      setProduct(null);
      setRelatedProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await productService.getProductById(productId);
      if (signal?.aborted) return;
      const mappedProduct = mapBackendProduct(unwrapApiData(response));

      if (!mappedProduct) {
        throw new Error('Product not found');
      }

      setProduct(mappedProduct);
      setRelatedProducts([]);
      setLoading(false);

      if (mappedProduct.categoryId) {
        const relatedResponse = await productService.getAllProducts(
          {
            categoryId: mappedProduct.categoryId,
            limit: 8,
          },
          { bustCache: true, signal }
        ).catch(() => null);
        if (signal?.aborted) return;
        const relatedPayload = unwrapApiData(relatedResponse);
        const mappedRelated = mapBackendProducts(relatedPayload?.products ?? relatedPayload ?? []).filter(
          (item) => item.id !== mappedProduct.id
        );
        setRelatedProducts(mappedRelated.slice(0, 4));
      } else {
        setRelatedProducts([]);
      }
    } catch (fetchError) {
      if (signal?.aborted) return;
      setProduct(null);
      setRelatedProducts([]);
      setError(getUserFacingErrorMessage(fetchError, 'Failed to load product'));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    const controller = new AbortController();
    fetchProductDetails(controller.signal);
    return () => controller.abort();
  }, [fetchProductDetails]);

  return {
    product,
    relatedProducts,
    loading,
    error,
    refetch: () => fetchProductDetails(),
  };
}

export default useProductDetails;
