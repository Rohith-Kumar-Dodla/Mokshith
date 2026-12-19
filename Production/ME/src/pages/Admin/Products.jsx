import React, { useEffect, useState } from 'react';
import { FiEye, FiEdit, FiTrash2 } from 'react-icons/fi';
import PageHeader from '../../components/admin/PageHeader';
import Card from '../../components/admin/Card';
import TableResponsive from '../../components/common/TableResponsive';
import StatusBadge from '../../components/admin/StatusBadge';
import SearchBar from '../../components/admin/SearchBar';
import FilterDropdown from '../../components/admin/FilterDropdown';
import Modal from '../../components/admin/Modal';
import DeleteRequestDialog from '../../components/admin/DeleteRequestDialog';
import ProcurementListings from './ProcurementListings';
import ImageUpload from '../../components/common/ImageUpload';
import BulkPricingEditor from '../../components/admin/BulkPricingEditor';
import useProducts from '../../hooks/useProducts';
import useCategories from '../../hooks/useCategories';
import productService from '../../services/productService';
import { getProductImageKey } from '../../utils/productMapper';
import {
  tiersToDiscountForm,
  discountFormToTiers,
  validateBulkDiscountForm,
} from '../../utils/bulkPricingUtils';

const EMPTY_FORM = {
  name: '',
  sku: '',
  description: '',
  categoryId: '',
  price: '',
  gst: '18',
  stock: '',
  moq: '1',
  isActive: true,
  bulkDiscountTiers: [{ minQuantity: '', discountAmount: '' }],
};

const Products = ({ canDelete = false, canRequestDelete = false }) => {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [requestSent, setRequestSent] = useState(false);
  const {
    products,
    loading,
    saving,
    error,
    actionError,
    successMessage,
    createProduct,
    updateProduct,
    deleteProduct,
    refetch,
    clearMessages,
  } = useProducts();
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStock, setSelectedStock] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [formError, setFormError] = useState(null);
  const [supplierComparison, setSupplierComparison] = useState({ loading: false, error: '', suppliers: [] });

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    ...categories.map((cat) => ({ value: cat.name, label: cat.name })),
  ];

  const stockOptions = [
    { value: 'all', label: 'All Stock Levels' },
    { value: 'in_stock', label: 'In Stock' },
    { value: 'low_stock', label: 'Low Stock' },
    { value: 'out_of_stock', label: 'Out of Stock' },
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesStock =
      selectedStock === 'all' ||
      (selectedStock === 'in_stock' && product.stock > 50) ||
      (selectedStock === 'low_stock' && product.stock > 0 && product.stock <= 50) ||
      (selectedStock === 'out_of_stock' && product.stock === 0);
    return matchesSearch && matchesCategory && matchesStock;
  });

  const resetFormState = () => {
    setFormData(EMPTY_FORM);
    setImageFile(null);
    setUploadedImage(null);
    setFormError(null);
    setSelectedProduct(null);
    setSupplierComparison({ loading: false, error: '', suppliers: [] });
  };

  const resetForm = () => {
    resetFormState();
    clearMessages();
  };

  const openCreateModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setIsViewModalOpen(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      description: product.description || '',
      categoryId: product.categoryId || '',
      price: String(product.price ?? ''),
      gst: String(product.gst ?? 18),
      stock: String(product.stock ?? ''),
      moq: String(product.minimumOrderQuantity ?? 1),
      isActive: product.isActive ?? product.status !== 'inactive',
      bulkDiscountTiers: tiersToDiscountForm(product.bulkPricing, product.price),
    });
    setImageFile(null);
    setUploadedImage(null);
    setFormError(null);
    clearMessages();
    setIsAddModalOpen(true);
    loadSupplierComparison(product.id);
  };

  const loadSupplierComparison = async (productId) => {
    if (!productId) return;
    setSupplierComparison({ loading: true, error: '', suppliers: [] });
    try {
      const result = await productService.getSupplierComparison(productId);
      setSupplierComparison({ loading: false, error: '', suppliers: result.suppliers || [] });
    } catch {
      setSupplierComparison({ loading: false, error: 'Unable to load supplier pricing', suppliers: [] });
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Deactivate product "${product.name}"? It will be removed from active catalog use while historical records are preserved.`)) return;
    try {
      await deleteProduct(product.id);
    } catch {
      // actionError surfaced via hook
    }
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    resetFormState();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError('Product name is required');
      return;
    }
    if (!formData.categoryId) {
      setFormError('Please select a category');
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setFormError('Price must be greater than 0');
      return;
    }
    if (formData.gst === '' || !Number.isFinite(Number(formData.gst)) || Number(formData.gst) < 0 || Number(formData.gst) > 100) {
      setFormError('GST must be between 0 and 100');
      return;
    }

    const bulkValidationError = validateBulkDiscountForm(
      formData.bulkDiscountTiers,
      Number(formData.price)
    );
    if (bulkValidationError) {
      setFormError(bulkValidationError);
      return;
    }

    const payload = {
      name: formData.name.trim(),
      sku: formData.sku.trim() || undefined,
      description: formData.description.trim(),
      categoryId: formData.categoryId,
      price: Number(formData.price),
      gst: Number(formData.gst),
      stock: Number(formData.stock) || 0,
      moq: Number(formData.moq) || 1,
      isActive: formData.isActive,
    };

    const bulkPricing = discountFormToTiers(formData.bulkDiscountTiers, Number(formData.price));
    payload.bulkPricing = bulkPricing;

    if (uploadedImage?.url) {
      payload.imageUrl = uploadedImage.url;
      if (uploadedImage.publicId) {
        payload.imagePublicId = uploadedImage.publicId;
      }
    }

    try {
      if (selectedProduct) {
        await updateProduct(selectedProduct.id, payload, imageFile);
      } else {
        await createProduct(payload, imageFile);
      }
      handleCloseModal();
    } catch (submitError) {
      setFormError(submitError.message);
    }
  };

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => clearMessages(), 4000);
    return () => clearTimeout(timer);
  }, [successMessage, clearMessages]);

  if (loading || categoriesLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 sm:p-12 text-center">
        <p className="text-sm text-gray-600">Loading products...</p>
      </div>
    );
  }

  if (error || categoriesError) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 sm:p-12 text-center">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Failed to load products</h3>
        <p className="text-xs sm:text-sm text-gray-600">{error || categoriesError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {requestSent && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Deletion request sent to Super Admin for approval.</p>}
      {canRequestDelete && <ProcurementListings onPublished={refetch} />}
      {deleteTarget && <DeleteRequestDialog target={deleteTarget} entityType="PRODUCT" onClose={() => setDeleteTarget(null)}
        onSent={() => { setDeleteTarget(null); setRequestSent(true); }} />}
      <PageHeader
        title="Product Management"
        subtitle="Manage products within your assigned area"
        buttonText="Add Product"
        onButtonClick={openCreateModal}
      />

      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {actionError && !isAddModalOpen && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <Card className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex-1">
            <SearchBar
              placeholder="Search products by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClear={() => setSearchTerm('')}
            />
          </div>
          <div className="flex gap-2 sm:gap-3">
            <FilterDropdown label="Category" options={categoryOptions} selected={selectedCategory} onSelect={setSelectedCategory} />
            <FilterDropdown label="Stock" options={stockOptions} selected={selectedStock} onSelect={setSelectedStock} />
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <TableResponsive>
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Product</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">SKU</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Category</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Price</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Stock</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img
                        key={getProductImageKey(product)}
                        src={product.imageUrl || product.image || 'https://via.placeholder.com/48'}
                        alt={product.name}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg img-responsive object-cover"
                      />
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">{product.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-700">{product.sku || '—'}{product.activePromotion && <span className="ml-2 rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">Promo</span>}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-700">{product.category}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-medium text-gray-900">₹{product.price.toFixed(2)}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-700">{product.stock}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <StatusBadge status={product.status} />
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <button type="button" onClick={() => handleViewProduct(product)} className="p-2 hover:bg-blue-100 rounded-lg" title="View">
                        <FiEye size={14} className="text-blue-600" />
                      </button>
                      <button type="button" onClick={() => handleEditProduct(product)} className="p-2 hover:bg-green-100 rounded-lg" title="Edit">
                        <FiEdit size={14} className="text-green-600" />
                      </button>
                      {canRequestDelete && product.isActive !== false && <button type="button" onClick={() => { setRequestSent(false); setDeleteTarget(product); }}
                        className="rounded-lg p-2 text-red-700 hover:bg-red-50" title="Request deletion" aria-label={`Request deletion of ${product.name}`}><FiTrash2 /></button>}
                      {canDelete && <button type="button" onClick={() => handleDeleteProduct(product)} className="p-2 hover:bg-red-100 rounded-lg" title="Deactivate product">
                        <FiTrash2 size={14} className="text-red-600" />
                      </button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableResponsive>
        {filteredProducts.length === 0 && (
          <div className="text-center py-8 sm:py-12">
            <p className="text-sm sm:text-base text-gray-500">No products found</p>
          </div>
        )}
      </Card>

      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        title={selectedProduct ? 'Edit Product' : 'Add New Product'}
        size="lg"
      >
        <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
          {(formError || actionError) && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError || actionError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Product Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter product name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">SKU</label>
              <input type="text" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })} className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Optional stock keeping unit" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Category</label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Description</label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter product description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Price (₹)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="product-gst" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">GST (%)</label>
              <input
                id="product-gst"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={formData.gst}
                onChange={(e) => setFormData({ ...formData, gst: e.target.value })}
                className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="sm:col-span-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Supplier Prices</h3>
                  <p className="text-xs text-gray-500">Internal reference only. Customer price is never changed automatically.</p>
                </div>
                {selectedProduct && <button type="button" onClick={() => loadSupplierComparison(selectedProduct.id)} className="text-sm text-blue-600 hover:underline">Retry</button>}
              </div>
              {!selectedProduct ? <p className="mt-3 text-sm text-gray-500">Save the global product, then edit it to view mapped supplier pricing.</p>
                : supplierComparison.loading ? <p className="mt-3 text-sm text-gray-500">Loading supplier prices...</p>
                  : supplierComparison.error ? <p className="mt-3 text-sm text-red-600">{supplierComparison.error}</p>
                    : supplierComparison.suppliers.length === 0 ? <p className="mt-3 text-sm text-gray-500">No supplier pricing available for this product.</p>
                      : <div className="mt-3 space-y-2">{supplierComparison.suppliers.map((supplier) => <div key={supplier.mappingId} className="flex flex-wrap items-center justify-between gap-2 rounded border bg-white px-3 py-2 text-sm"><span><span className="font-medium">{supplier.supplierName}</span>{supplier.companyName ? ` · ${supplier.companyName}` : ''}</span><span className="font-semibold">{supplier.currentSupplierPrice == null ? 'Price not set' : `₹${Number(supplier.currentSupplierPrice).toFixed(2)}`} · {supplier.availabilityStatus}</span></div>)}</div>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Minimum Order Quantity</label>
              <input
                type="number"
                min="1"
                value={formData.moq}
                onChange={(e) => setFormData({ ...formData, moq: e.target.value })}
                className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Status</label>
              <select
                value={formData.isActive ? 'active' : 'inactive'}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'active' })}
                className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="active">Active</option>
                {(!canRequestDelete || !selectedProduct || selectedProduct.isActive === false) && <option value="inactive">Inactive</option>}
              </select>
            </div>
            <div className="sm:col-span-2">
              <ImageUpload
                key={selectedProduct?.id || 'new-product'}
                label="Product Image"
                value={imageFile}
                previewUrl={uploadedImage?.url || selectedProduct?.storedImage || ''}
                onChange={setImageFile}
                onUploaded={setUploadedImage}
                onClear={() => {
                  setImageFile(null);
                  setUploadedImage(null);
                }}
                uploadFolder="mokshith/products"
                autoUpload
                disabled={saving}
              />
            </div>
            <BulkPricingEditor
              tiers={formData.bulkDiscountTiers}
              basePrice={Number(formData.price) || 0}
              onChange={(bulkDiscountTiers) => setFormData({ ...formData, bulkDiscountTiers })}
              disabled={saving}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={handleCloseModal} className="px-4 sm:px-6 py-2.5 h-12 border border-gray-200 rounded-lg hover:bg-gray-50" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="px-4 sm:px-6 py-2.5 h-12 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50" disabled={saving}>
              {saving ? 'Saving...' : selectedProduct ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Product Details" size="lg">
        {selectedProduct && (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              <img
                src={selectedProduct.imageUrl || selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full sm:w-48 h-48 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{selectedProduct.name}</h3>
                <p className="text-sm sm:text-base text-gray-600 mt-2">{selectedProduct.description}</p>
                <div className="mt-4">
                  <StatusBadge status={selectedProduct.status} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
                <p className="text-xs sm:text-sm text-gray-600">Category</p>
                <p className="text-xs sm:text-base font-semibold text-gray-900">{selectedProduct.category}</p>
              </div>
              <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
                <p className="text-xs sm:text-sm text-gray-600">Price</p>
                <p className="text-xs sm:text-base font-semibold text-gray-900">₹{selectedProduct.price.toFixed(2)}</p>
              </div>
              <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
                <p className="text-xs sm:text-sm text-gray-600">Stock</p>
                <p className="text-xs sm:text-base font-semibold text-gray-900">{selectedProduct.stock}</p>
              </div>
              <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
                <p className="text-xs sm:text-sm text-gray-600">MOQ</p>
                <p className="text-xs sm:text-base font-semibold text-gray-900">{selectedProduct.minimumOrderQuantity}</p>
              </div>
            </div>
            {selectedProduct.bulkPricing?.length > 0 && (
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-gray-900 mb-2">Bulk Discounts</p>
                <ul className="space-y-1">
                  {selectedProduct.bulkPricing.map((tier, index) => {
                    const minQty = tier.minQuantity ?? tier.minQty;
                    const discount = Math.max(selectedProduct.price - tier.price, 0);
                    return (
                      <li key={index} className="text-sm text-gray-700">
                        Buy {minQty}+ → ₹{tier.price.toFixed(2)}/item (Save ₹{discount.toFixed(2)}/item)
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Products;
