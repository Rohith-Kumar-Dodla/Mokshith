import { useState } from 'react';
import { Package } from 'lucide-react';

export default function CatalogImage({ src, alt, fallback = <Package size={36} strokeWidth={1.4} aria-hidden="true" /> }) {
  const [failedSource, setFailedSource] = useState(null);

  if (!src || src === failedSource) {
    return fallback;
  }

  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailedSource(src)} />;
}
