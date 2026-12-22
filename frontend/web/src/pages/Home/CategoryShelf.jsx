import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { EntryLink } from './StorefrontAccess';
import CatalogImage from './CatalogImage';
import { categoryPath } from '../../components/vendor/CategoryTile';
import { catalogLink, editorialCategoryImage, parentCategoryId } from './catalog';

export default function CategoryShelf({ categories, loading, error, retry, products, allCategories, vendor = false }) {
  const parentById = new Map(allCategories.map((category) => [category.id, parentCategoryId(category)]));
  const productImages = new Map();
  products.forEach((product) => {
    if (product.imageUrl && !productImages.has(product.categoryId)) productImages.set(product.categoryId, product.imageUrl);
    const parent = parentById.get(product.categoryId);
    if (parent && product.imageUrl && !productImages.has(parent)) productImages.set(parent, product.imageUrl);
  });

  return (
    <section className="dd-section" id="categories" aria-labelledby="categories-title">
      <div className="dd-section-heading">
        <h2 id="categories-title">{vendor ? 'Browse Categories' : 'SHOP BY CATEGORY'}</h2>
        <EntryLink to={vendor ? '/vendor/categories' : catalogLink()} className="dd-text-link">Show all <ArrowRight size={16} aria-hidden="true" /></EntryLink>
      </div>
      {!loading && !categories.length && (
        <div className="dd-category-empty">
          <p>{error ? 'Departments are temporarily unavailable.' : 'No departments are listed yet.'}</p>
          {error && <button type="button" onClick={retry} className="dd-text-link">Retry departments</button>}
        </div>
      )}
      {(loading || categories.length > 0) && <ul className="dd-category-shelf" aria-busy={loading}>
        {loading ? Array.from({ length: 6 }, (_, index) => (
          <li className="dd-skeleton dd-category-skeleton" key={index} aria-hidden="true" />
        )) : (vendor ? categories : categories.slice(0, 12)).map((category) => {
          const initials = <span className="dd-category-initial" aria-hidden="true">{category.name.slice(0, 2)}</span>;
          return (
            <li key={category.id}>
              <EntryLink to={vendor ? categoryPath(category.id) : catalogLink({ categoryId: category.id })} className="dd-category-card">
                <span className="dd-category-image">
                  <CatalogImage src={category.storedImage || editorialCategoryImage(category.name) || productImages.get(category.id)} alt=""
                    fallback={<CatalogImage src={editorialCategoryImage(category.name)} alt="" fallback={initials} />} />
                </span>
                <span>{category.name}</span><ArrowUpRight size={16} aria-hidden="true" />
              </EntryLink>
            </li>
          );
        })}
      </ul>}
    </section>
  );
}

