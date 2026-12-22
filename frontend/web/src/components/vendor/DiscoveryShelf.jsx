import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { StorefrontError } from './StorefrontFeedback';

export default function DiscoveryShelf({ title, description, to, allLabel, actionLabel = 'See all', items, renderItem, loading, error, retry, empty, variant }) {
  const id = useId();
  const track = useRef(null);
  const [bounds, setBounds] = useState({ previous: false, next: false });
  const count = loading ? 4 : items.length;
  const hasTrack = !error && count > 0;
  const measure = () => {
    const node = track.current;
    if (!node) return;
    const previous = node.scrollLeft > 2;
    const next = node.scrollLeft + node.clientWidth < node.scrollWidth - 2;
    setBounds(current => current.previous === previous && current.next === next ? current : { previous, next });
  };

  useEffect(() => {
    const node = track.current;
    if (!node) return undefined;
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasTrack, count]);

  function move(direction) {
    const node = track.current;
    if (!node || node.children.length < 2) return;
    const step = node.children[1].offsetLeft - node.children[0].offsetLeft;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    node.scrollBy({ left: step * direction, behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  return <section className={'vc-section vc-shelf vc-shelf-' + variant} aria-labelledby={id}>
    <div className="vc-section-head">
      <div><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>
      <Link className="vc-link vc-shelf-all" aria-label={allLabel} to={to}>{actionLabel} <FiArrowRight aria-hidden="true" /></Link>
    </div>
    {error ? <StorefrontError message={error} retry={retry} /> : hasTrack ? <>
      <button className="vc-outline vc-shelf-arrow vc-shelf-prev" type="button" aria-label={'Previous in ' + title}
        aria-controls={id + '-track'} disabled={loading || !bounds.previous} onClick={() => move(-1)}><FiChevronLeft aria-hidden="true" /></button>
      <ul ref={track} id={id + '-track'} className="vc-shelf-track" aria-label={title + ' items'}
        tabIndex={loading ? undefined : 0} aria-busy={loading || undefined} onScroll={measure}
        onKeyDown={event => {
          if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }}>
        {loading ? Array.from({ length: count }, (_, index) => <li className="vc-skeleton" aria-hidden="true" key={index} />)
          : items.map(item => <li key={item.id || item._id}>{renderItem(item)}</li>)}
      </ul>
      <button className="vc-outline vc-shelf-arrow vc-shelf-next" type="button" aria-label={'Next in ' + title}
        aria-controls={id + '-track'} disabled={loading || !bounds.next} onClick={() => move(1)}><FiChevronRight aria-hidden="true" /></button>
    </> : <p className="vc-panel vc-status">{empty}</p>}
  </section>;
}
