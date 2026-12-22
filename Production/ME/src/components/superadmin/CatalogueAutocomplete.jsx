import { useCallback, useId, useState } from 'react';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import { useOperationsResource } from './OperationsView';

export default function CatalogueAutocomplete({ label, value, selection, onChange, onSelect, load, renderOption, empty, placeholder, maxLength = 100, readOnly }) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const listId = useId();
  const term = value.trim().slice(0, 100);
  const search = useDebouncedValue(term, 220);
  const searching = term !== search;
  const request = useCallback(signal => load({ page: 1, limit: 8, search }, signal), [load, search]);
  const resource = useOperationsResource(request, 'Unable to load options.', open && !readOnly);
  const items = searching ? [] : resource.data || [];
  const active = highlight < items.length ? highlight : -1;
  const displayList = open && !readOnly;

  function choose(item) {
    onSelect(item);
    setOpen(false);
    setHighlight(-1);
  }

  function handleKey(event) {
    if (event.key === 'Escape' && displayList) {
      event.stopPropagation();
      setOpen(false);
      return;
    }
    if (event.key === 'Enter' && displayList) {
      event.preventDefault();
      if (active >= 0) choose(items[active]);
      else if (items.length === 1) choose(items[0]);
      else setOpen(false);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    setOpen(true);
    if (!items.length) return;
    const next = event.key === 'ArrowDown' ? Math.min(active + 1, items.length - 1)
      : active <= 0 ? items.length - 1 : active - 1;
    setHighlight(next);
    document.getElementById(listId + '-' + next)?.scrollIntoView({ block: 'nearest' });
  }

  if (readOnly) return <label>{label}<input readOnly value={selection?.name || ''} /></label>;
  return <div className="relative">
    <label>{label}<input role="combobox" aria-required="true" aria-autocomplete="list" aria-expanded={displayList}
      aria-controls={displayList ? listId : undefined} aria-activedescendant={displayList && active >= 0 ? listId + '-' + active : undefined}
      placeholder={placeholder} value={value} maxLength={maxLength} autoComplete="off"
      onFocus={() => { setOpen(true); setHighlight(-1); }} onClick={() => setOpen(true)}
      onBlur={() => setOpen(false)} onKeyDown={handleKey}
      onChange={event => { onChange(event.target.value); setHighlight(-1); setOpen(true); }} /></label>
    {displayList && <div className="absolute inset-x-0 top-full z-10 max-h-44 overflow-auto rounded border bg-white shadow">
      <ul id={listId} role="listbox" aria-label={label + ' options'}>
        {items.map((item, index) => <li id={listId + '-' + index} key={item._id} role="option"
          aria-selected={index === active || item._id === selection?._id}
          className={`cursor-pointer px-3 py-2 ${index === active ? 'bg-blue-100' : 'hover:bg-blue-50'}`}
          onMouseDown={event => event.preventDefault()} onClick={() => choose(item)}>{renderOption(item)}</li>)}
      </ul>
      {(searching || resource.loading) ? <p className="p-2 text-sm" role="status">Searching…</p>
        : resource.error ? <p className="p-2 text-sm" role="alert">{resource.error}</p>
        : !items.length && <p className="p-2 text-sm" role="status">{empty}</p>}
    </div>}
  </div>;
}
