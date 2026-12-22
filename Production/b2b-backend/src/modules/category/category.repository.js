import Category from './category.model.js';
import Product from '../product/product.model.js';
import { CUSTOMER_CATALOG_SCOPE_FILTER } from '../../constants/catalogScope.js';

export const createCategory = async (data) => Category.create(data);

async function attachProductCounts(categories = []) {
  if (!categories.length) {
    return categories;
  }

  const counts = await Product.aggregate([
    { $match: { ...CUSTOMER_CATALOG_SCOPE_FILTER, categoryId: { $in: categories.map((row) => row._id) } } },
    { $group: { _id: '$categoryId', productCount: { $sum: 1 },
      activeProductCount: { $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] } },
    } },
  ]);

  const countByCategoryId = new Map(
    counts.map(({ _id, ...count }) => [String(_id), count])
  );

  return categories.map((category) => ({
    ...category,
    productCount: 0,
    activeProductCount: 0,
    ...countByCategoryId.get(String(category._id)),
  }));
}

export const findAllCategories = async (filter = {}, pagination) => {
  const query = Category.find(filter)
    .populate('parentId', 'name')
    .select('-__v')
    .lean();
  if (pagination) query.sort(pagination.sort).skip(pagination.skip).limit(pagination.limit);
  const categories = await query;

  return attachProductCounts(categories);
};

export const findById = async (id) => {
  const category = await Category.findById(id).populate('parentId').select('-__v').lean();
  if (!category) {
    return null;
  }

  const [withCount] = await attachProductCounts([category]);
  return withCount;
};

export const updateCategory = async (id, data) => {
  const updated = await Category.findByIdAndUpdate(id, data, { new: true, runValidators: true })
    .populate('parentId', 'name')
    .select('-__v')
    .lean();

  if (!updated) {
    return null;
  }

  const [withCount] = await attachProductCounts([updated]);
  return withCount;
};

export const deleteCategory = async (id, version = {}) =>
  Category.findOneAndDelete({ _id: id, ...version });
