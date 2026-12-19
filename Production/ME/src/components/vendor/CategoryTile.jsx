import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import CatalogImage from '../../pages/Home/CatalogImage';
import { editorialCategoryImage, parentCategoryId } from '../../pages/Home/catalog';
import { VendorLinkCard } from './VendorCard';

export function categoryPath(id) {
  return '/vendor/products?categoryId=' + encodeURIComponent(id);
}

export default function CategoryTile({ category, childrenCategories = [], storefront = false }) {
  const description = category.description === 'Browse ' + category.name + ' products' ? '' : category.description;
  const image = <CatalogImage src={category.storedImage || editorialCategoryImage(category.name)} alt="" />;
  if (storefront) return <VendorLinkCard to={categoryPath(category.id)} media={image} title={category.name} action="Browse category" />;

  return <article className="vc-category">
    <Link to={categoryPath(category.id)}>
      <div className="vc-category-photo">{image}</div>
      <span className="vc-category-label">{category.name}<FiArrowUpRight aria-hidden="true" /></span>
    </Link>
    {description && <p>{description}</p>}
    {childrenCategories.length > 0 && <div className="vc-category-children">
      {childrenCategories.filter(item => parentCategoryId(item) === category.id).map(item =>
        <Link key={item.id} to={categoryPath(item.id)}>{item.name}</Link>)}
    </div>}
  </article>;
}
