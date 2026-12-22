import { useCallback, useEffect, useRef, useState } from 'react';
import productService from '../services/productService';
import { mapBackendProduct, mapBackendProducts } from '../utils/productMapper';
import { unwrapApiData, getUserFacingErrorMessage } from '../utils/apiResponse';

export function useProductDetails(productId) {
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [supplierProducts, setSupplierProducts] = useState([]);
  const [supplier, setSupplier] = useState(null);
  const [supplierLoading, setSupplierLoading] = useState(false);
  const request = useRef(null);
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
      const response = await productService.getProductById(productId, { params: { discovery: 'vendor' }, signal });
      if (signal?.aborted) return;
      const mappedProduct = mapBackendProduct(unwrapApiData(response));

      if (!mappedProduct) {
        throw new Error('Product not found');
      }

      setProduct(mappedProduct);
      setRelatedProducts([]);
      setSupplierProducts([]);
      const supplier = mappedProduct.suppliers?.[0] || null;
      setSupplier(supplier);
      setLoading(false);
      const loadRelated = async (filter, setter) => {
        const response = await productService.getAllProducts({ ...filter, discovery: 'vendor', availability: 'purchasable', excludeId: mappedProduct.id, limit: 6 }, { signal }).catch(() => null);
        if (signal?.aborted) return;
        const payload = unwrapApiData(response);
        const rows = mapBackendProducts(payload?.products ?? payload ?? []).filter(item => item.id !== mappedProduct.id && item.status === 'active');
        setter([...new Map(rows.map(item => [item.id, item])).values()].slice(0, 6));
      };
      if (mappedProduct.categoryId) await loadRelated({ categoryId: mappedProduct.categoryId, exactCategory: 1 }, setRelatedProducts);
    } catch (fetchError) {
      if (signal?.aborted) return;
      setProduct(null);
      setRelatedProducts([]);
      setSupplierProducts([]);
      setSupplier(null);
      setError(getUserFacingErrorMessage(fetchError, 'Failed to load product'));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [productId]);

  const refetch = useCallback(() => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    fetchProductDetails(controller.signal);
  }, [fetchProductDetails]);
  useEffect(() => { refetch(); return () => request.current?.abort(); }, [refetch]);
  useEffect(() => {
    if (!product || !supplier || product.id !== productId) return;
    const controller = new AbortController();
    setSupplierProducts([]);
    setSupplierLoading(true);
    productService.getAllProducts({ discovery: 'vendor', supplierId: supplier._id, availability: 'purchasable', excludeId: product.id, limit: 6 }, { signal: controller.signal })
      .then(response => {
        if (controller.signal.aborted) return;
        const payload = unwrapApiData(response);
        const rows = mapBackendProducts(payload?.products ?? payload ?? []).filter(item => item.id !== product.id && item.status === 'active');
        setSupplierProducts([...new Map(rows.map(item => [item.id, item])).values()].slice(0, 6));
      }).catch(() => {}).finally(() => { if (!controller.signal.aborted) setSupplierLoading(false); });
    return () => controller.abort();
  }, [product, productId, supplier]);

  return {
    product,
    relatedProducts,
    supplierProducts,
    supplier,
    supplierLoading,
    selectSupplier: id => setSupplier(product?.suppliers?.find(item => String(item._id) === id) || null),
    loading,
    error,
    refetch,
  };
}

export default useProductDetails;
