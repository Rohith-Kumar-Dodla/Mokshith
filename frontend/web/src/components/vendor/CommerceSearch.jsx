import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FiSearch, FiArrowUpRight, FiX } from 'react-icons/fi';
import productService from '../../services/productService';
import { mapBackendProducts } from '../../utils/productMapper';
import { unwrapApiData } from '../../utils/apiResponse';

export default function CommerceSearch({ categories = [] }) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const committed = pathname === '/vendor/products' ? params.get('q') || '' : '';
  const [value, setValue] = useState(committed);
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [active, setActive] = useState(-1);
  const id = useId();
  const input = useRef(null);
  const term = value.trim();
  const categoryMatches = term.length >= 2 ? (categories || []).filter(category =>
    category.name?.toLowerCase().includes(term.toLowerCase())).slice(0, 3) : [];
  const options = [
    ...suggestions.map(product => ({ label: product.name, hint: product.category, to: '/vendor/products/' + product.id })),
    ...categoryMatches.map(category => ({ label: category.name, hint: 'Category', to: '/vendor/products?categoryId=' + encodeURIComponent(category.id) })),
  ];
  const showOptions = open && options.length > 0;

  useEffect(() => { setValue(committed); setOpen(false); setActive(-1); }, [committed, pathname]);

  useEffect(() => {
    setActive(-1);
    setSuggestions([]);
    if (!open || term.length < 2) return undefined;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await productService.getAllProducts({ search: term, limit: 5 }, { signal: controller.signal });
        const payload = unwrapApiData(response);
        if (!controller.signal.aborted) setSuggestions(mapBackendProducts(payload?.products ?? payload ?? []).slice(0, 5));
      } catch {
        if (!controller.signal.aborted) setSuggestions([]);
      }
    }, 250);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [open, term]);

  const submit = (event) => {
    event.preventDefault();
    const target = showOptions && active >= 0 ? options[active]?.to : null;
    const next = new URLSearchParams(pathname === '/vendor/products' ? params : undefined);
    if (term) next.set('q', term); else next.delete('q');
    next.delete('page');
    navigate(target || '/vendor/products' + (next.size ? '?' + next : ''));
    setOpen(false);
    input.current?.blur();
  };

  return <form className="vc-search" role="search" onSubmit={submit}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <FiSearch aria-hidden="true" />
    <input ref={input} role="combobox" aria-autocomplete="list" aria-expanded={showOptions} aria-label="Search the catalog"
      aria-controls={showOptions ? id : undefined} aria-activedescendant={showOptions && active >= 0 ? id + '-' + active : undefined}
      placeholder="Search products and categories" value={value} maxLength={100}
      onChange={(event) => { setValue(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') { setOpen(false); setActive(-1); }
        if (!showOptions || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
        event.preventDefault();
        setActive(index => index < 0 ? (event.key === 'ArrowDown' ? 0 : options.length - 1)
          : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
      }} />
    {value && <button className="vc-icon" type="button" aria-label="Clear catalog search" onClick={() => { setValue(''); input.current?.focus(); }}><FiX /></button>}
    <button className="vc-search-submit" type="submit" aria-label="Search">Search</button>
    {showOptions && <ul id={id} role="listbox" className="vc-suggestions">
      {options.map(({ label, hint, to }, index) => <li key={to} id={id + '-' + index} role="option" aria-selected={index === active}>
        <Link tabIndex={-1} to={to} onMouseDown={(event) => event.preventDefault()} onClick={() => setOpen(false)}>
          <span>{label}<small>{hint}</small></span><FiArrowUpRight aria-hidden="true" />
        </Link>
      </li>)}
    </ul>}
  </form>;
}
