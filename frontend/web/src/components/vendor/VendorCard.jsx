import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

export default function VendorCard({ media, title, children, ...attributes }) {
  return <article className="vc-card" {...attributes}>
    <div className="vc-card-media">{media}</div>
    <div className="vc-card-body"><h3>{title}</h3>{children}</div>
  </article>;
}

export function VendorLinkCard({ to, media, title, detail, action }) {
  return <Link className="vc-card-link" to={to} aria-label={[action, title, detail].filter(Boolean).join(', ')}>
    <VendorCard media={<div className="vc-card-image">{media}</div>} title={title}>
      {detail && <p className="vc-card-meta">{detail}</p>}
      <div className="vc-card-controls">
        <span className="vc-button">{action} <FiArrowRight aria-hidden="true" /></span>
      </div>
    </VendorCard>
  </Link>;
}
