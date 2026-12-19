import React, { useEffect, useRef, useState } from 'react';
import { FiEdit, FiTrash2, FiEye, FiFolder, FiGrid, FiList } from 'react-icons/fi';
import PageHeader from '../../components/admin/PageHeader';
import Card from '../../components/admin/Card';
import TableResponsive from '../../components/common/TableResponsive';
import StatusBadge from '../../components/admin/StatusBadge';
import Modal from '../../components/admin/Modal';
import DeleteRequestDialog from '../../components/admin/DeleteRequestDialog';
import PublishProcurementCategory from './PublishProcurementCategory';
import ImageUpload from '../../components/common/ImageUpload';
import useCategories from '../../hooks/useCategories';
import { dateLabel, Paginator } from '../../components/superadmin/OperationsView';

const EMPTY_FORM = {
  name: '',
  description: '',
  isActive: true,
};

const Categories = ({ canDelete = false, canRequestDelete = false }) => {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [requestSent, setRequestSent] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);
  const [view, setView] = useState(canRequestDelete ? 'grid' : 'list');
  const {
    categories,
    loading,
    refreshing,
    saving,
    error,
    actionError,
    successMessage,
    createCategory,
    updateCategory,
    deleteCategory,
    clearMessages,
    refetch,
  } = useCategories({ staffCatalog: canRequestDelete || canDelete });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [formError, setFormError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const pending = useRef(false);

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setImageFile(null);
    setUploadedImage(null);
    setFormError(null);
    setSelectedCategory(null);
    clearMessages();
  };

  const openCreateModal = () => {
    resetForm();
    setIsAddModalOpen(true);
  };

  const handleViewCategory = (category) => {
    setSelectedCategory(category);
    setIsViewModalOpen(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name || '',
      description: category.description || '',
      isActive: category.status !== 'inactive',
    });
    setImageFile(null);
    setUploadedImage(null);
    setFormError(null);
    clearMessages();
    setIsAddModalOpen(true);
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"? This is irreversible and will only succeed when nothing references it.`)) return;
    try {
      await deleteCategory(category.id);
    } catch {
      // actionError surfaced via hook
    }
  };

  const handleCloseModal = () => {
    if (uploading || pending.current) return;
    setIsAddModalOpen(false);
    resetForm();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (uploading || pending.current) return;
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError('Category name is required');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      isActive: formData.isActive,
    };

    if (uploadedImage?.url) {
      payload.imageUrl = uploadedImage.url;
      if (uploadedImage.publicId) {
        payload.imagePublicId = uploadedImage.publicId;
      }
    }

    pending.current = true;
    try {
      if (selectedCategory) {
        await updateCategory(selectedCategory.id, payload, imageFile);
      } else {
        await createCategory(payload, imageFile);
      }
      setIsAddModalOpen(false);
    } catch (submitError) {
      setFormError(submitError.message);
    } finally {
      pending.current = false;
    }
  };

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => clearMessages(), 4000);
    return () => clearTimeout(timer);
  }, [successMessage, clearMessages]);

  const filtered = categories.filter((row) => row.name.toLowerCase().includes(search.trim().toLowerCase())
    && (status === 'all' || (status === 'procurement' ? row.procurementOnly : !row.procurementOnly && row.status === status)))
    .sort((a, b) => sort === 'updated' ? Date.parse(b.updatedAt) - Date.parse(a.updatedAt) : a.name.localeCompare(b.name));
  const pages = Math.max(1, Math.ceil(filtered.length / 20));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * 20, currentPage * 20);

  const cardStatus = (category) => category.procurementOnly
    ? <span className="dd-category-state">Procurement only</span> : <StatusBadge status={category.status} />;
  const categoryActions = (category) => <div className="dd-category-actions">
    <button type="button" className="sa-action" onClick={() => handleViewCategory(category)} aria-label={'View ' + category.name} title="View"><FiEye aria-hidden="true" /></button>
    <button type="button" className="sa-action" onClick={() => handleEditCategory(category)} aria-label={'Edit ' + category.name} title="Edit"><FiEdit aria-hidden="true" /></button>
    {!category.procurementOnly && <button type="button" disabled={saving} className="sa-action"
      onClick={() => updateCategory(category.id, { isActive: category.status === 'inactive' }).catch(() => {})}>
      {category.status === 'inactive' ? 'Activate' : 'Deactivate'}
    </button>}
    {canRequestDelete && <button type="button" className="sa-action" data-danger="true"
      onClick={() => { setRequestSent(false); setDeleteTarget(category); }} title="Request deletion"
      aria-label={'Request deletion of ' + category.name}><FiTrash2 aria-hidden="true" /></button>}
    {category.procurementOnly && <PublishProcurementCategory category={category} onPublished={refetch} />}
    {canDelete && <button type="button" className="sa-action" data-danger="true" onClick={() => handleDeleteCategory(category)}
      aria-label={'Delete ' + category.name} title="Delete"><FiTrash2 aria-hidden="true" /></button>}
  </div>;

  if (loading && categories.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 sm:p-12 text-center">
        <p className="text-sm text-gray-600">Loading categories...</p>
      </div>
    );
  }

  if (error && categories.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-8 sm:p-12 text-center">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Failed to load categories</h3>
        <p className="text-xs sm:text-sm text-gray-600 mb-4">{error}</p>
        <button
          type="button"
          onClick={refetch}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {requestSent && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Deletion request sent to Super Admin for approval.</p>}
      {deleteTarget && <DeleteRequestDialog target={deleteTarget} entityType="CATEGORY" onClose={() => setDeleteTarget(null)}
        onSent={() => { setDeleteTarget(null); setRequestSent(true); }} />}
      <PageHeader
        title="Product Categories"
        subtitle="Manage product categories within your assigned area"
        buttonText="Add Category"
        onButtonClick={openCreateModal}
      />

      {refreshing && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          Refreshing categories...
        </div>
      )}

      {error && categories.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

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

      <div className="dd-surface sa-ops-toolbar" aria-label="Category filters">
        <label className="grid gap-1 text-sm">Search categories<input className="rounded border p-2" placeholder="Category name" value={search}
          onChange={(event) => { setPage(1); setSearch(event.target.value); }} /></label>
        <label className="grid gap-1 text-sm">Status<select className="rounded border p-2" value={status}
          onChange={(event) => { setPage(1); setStatus(event.target.value); }}>
          <option value="all">All categories</option><option value="active">Active</option><option value="inactive">Inactive</option>
          <option value="procurement">Procurement only</option>
        </select></label>
        <label className="grid gap-1 text-sm">Sort<select className="rounded border p-2" value={sort}
          onChange={(event) => { setPage(1); setSort(event.target.value); }}>
          <option value="name">Name</option><option value="updated">Recently updated</option>
        </select></label>
        <div className="dd-segment dd-category-toggle" role="group" aria-label="Category view">
          <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><FiGrid aria-hidden="true" /> Grid</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><FiList aria-hidden="true" /> List</button>
        </div>
      </div>
      <p className="dd-results-count" role="status">{filtered.length} {filtered.length === 1 ? 'category' : 'categories'}</p>
      {view === 'grid' && visible.length > 0 && <div className="dd-category-grid">
        {visible.map((category) => <article key={category.id} className="dd-surface dd-category">
          <div className="dd-category-image">
            <FiFolder size={30} aria-hidden="true" />
            {category.image && <img src={category.image} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />}
          </div>
          <div className="dd-category-content">
            <div className="dd-category-title"><h2>{category.name}</h2>{cardStatus(category)}</div>
            {category.description && <p>{category.description}</p>}
            <dl><div><dt>Products</dt><dd>{category.productCount ?? 0}</dd></div>
              <div><dt>Active</dt><dd>{category.activeProductCount ?? 0}</dd></div>
              <div><dt>Updated</dt><dd>{dateLabel(category.updatedAt)}</dd></div></dl>
            {categoryActions(category)}
          </div>
        </article>)}
      </div>}
      {view === 'list' && visible.length > 0 && <Card className="overflow-hidden p-0 dd-category-list">
        <TableResponsive>
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Category Name</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Products / active</th>
                <th className="text-left px-4 py-3 text-xs">Last updated</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Status</th>
                <th className="text-left px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((category) => (
                <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <img src={category.image} alt={category.name} className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg object-cover" />
                      <div><span className="text-xs sm:text-sm font-medium text-gray-900">{category.name}</span>
                        <p className="max-w-xs break-words text-xs text-slate-600">{category.description}</p></div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm text-gray-700">{category.productCount} / {category.activeProductCount ?? 0}</td>
                  <td className="px-4 py-3 text-xs">{dateLabel(category.updatedAt)}</td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    {cardStatus(category)}
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <button type="button" onClick={() => handleViewCategory(category)} className="p-2 hover:bg-blue-100 rounded-lg" title="View">
                        <FiEye size={14} className="text-blue-600" />
                      </button>
                      <button type="button" onClick={() => handleEditCategory(category)} className="p-2 hover:bg-green-100 rounded-lg" title="Edit">
                        <FiEdit size={14} className="text-green-600" />
                      </button>
                      {!category.procurementOnly && <button type="button" disabled={saving} className="rounded-lg border px-2 py-1 text-xs"
                        onClick={() => updateCategory(category.id, { isActive: category.status === 'inactive' }).catch(() => {})}>
                        {category.status === 'inactive' ? 'Activate' : 'Deactivate'}
                      </button>}
                      {canRequestDelete && <button type="button" onClick={() => { setRequestSent(false); setDeleteTarget(category); }}
                        className="rounded-lg p-2 text-red-700 hover:bg-red-50" title="Request deletion" aria-label={`Request deletion of ${category.name}`}><FiTrash2 /></button>}
                      {category.procurementOnly && <PublishProcurementCategory category={category} onPublished={refetch} />}
                      {canDelete && <button type="button" onClick={() => handleDeleteCategory(category)} className="p-2 hover:bg-red-100 rounded-lg" title="Delete">
                        <FiTrash2 size={14} className="text-red-600" />
                      </button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableResponsive>
      </Card>}
      {!visible.length && <Card><p className="sa-table-state">No categories match your filters.</p></Card>}
      <Paginator page={currentPage} pages={pages} onPage={setPage} />

      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        presentation={canRequestDelete ? 'drawer' : undefined}
        title={selectedCategory ? 'Edit Category' : 'Add New Category'}
        size="md"
      >
        <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
          {(formError || actionError) && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {formError || actionError}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Category Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter category name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Description</label>
            <textarea
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter category description"
            />
          </div>

          <ImageUpload
            key={selectedCategory?.id || 'new-category'}
            label="Category Image"
            value={imageFile}
            previewUrl={uploadedImage?.url || selectedCategory?.storedImage || ''}
            onChange={setImageFile}
            onUploaded={setUploadedImage}
            onUploadingChange={setUploading}
            onClear={() => {
              setImageFile(null);
              setUploadedImage(null);
            }}
            uploadFolder="mokshith/categories"
            autoUpload
            disabled={saving}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Status</label>
            <select
              value={formData.isActive ? 'active' : 'inactive'}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'active' })}
              className="w-full px-4 py-2.5 h-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={handleCloseModal} className="px-4 sm:px-6 py-2.5 h-12 border border-gray-200 rounded-lg hover:bg-gray-50" disabled={saving || uploading}>
              Cancel
            </button>
            <button type="submit" className="px-4 sm:px-6 py-2.5 h-12 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50" disabled={saving || uploading}>
              {saving ? 'Saving...' : selectedCategory ? 'Update Category' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Category Details" size="md">
        {selectedCategory && (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              <img src={selectedCategory.image} alt={selectedCategory.name} className="w-full sm:w-32 h-32 rounded-lg object-cover" />
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{selectedCategory.name}</h3>
                <p className="text-sm sm:text-base text-gray-600 mt-2">{selectedCategory.description}</p>
                <div className="mt-4">
                  <StatusBadge status={selectedCategory.status} />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Categories;
