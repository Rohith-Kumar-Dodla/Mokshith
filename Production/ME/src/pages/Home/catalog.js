export const heroImage = {
  media: '(width < 640px)',
  small: '/storefront/editorial-hero-small.webp',
  large: '/storefront/editorial-hero.webp',
};

export function catalogLink({ query, categoryId, page, collection } = {}) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (collection) params.set('collection', collection);
  if (categoryId) params.set('categoryId', categoryId);
  if (page > 1) params.set('page', page);
  return `/${params.size ? `?${params}` : ''}#catalog`;
}

export function parentCategoryId(category) {
  return category.parentId?._id || category.parentId?.id || category.parentId;
}

const categoryArtwork = [
  [/\b(grains?|rice|flour|staples)\b/i, 'grains'],
  [/\b(oils?|ghee)\b/i, 'oils'],
  [/\b(pulses|beans|lentils|legumes)\b/i, 'pulses'],
  [/\b(beverages|drinks|water)\b/i, 'beverages'],
  [/\b(cleaning|housekeeping|hygiene)\b/i, 'cleaning'],
  [/\b(packaging|paper bags|takeout)\b/i, 'packaging'],
];

export function editorialCategoryImage(name) {
  const artwork = categoryArtwork.find(([pattern]) => pattern.test(name));
  return artwork ? `/storefront/category-${artwork[1]}.webp` : '';
}
