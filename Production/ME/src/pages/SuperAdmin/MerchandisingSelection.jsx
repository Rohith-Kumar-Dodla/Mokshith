export default function MerchandisingSelection({ label, options, selected, onChange, max }) {
  function moveUp(index) {
    const next = [...selected];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    onChange(next);
  }

  return <div className="space-y-2">
    <label>{label}
      <select value="" onChange={event => onChange([...selected, event.target.value])} disabled={selected.length >= max}>
        <option value="" disabled>Add an item</option>
        {options.filter(item => !selected.includes(item.id)).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
    <ol className="space-y-1">
      {selected.map((id, index) => <li key={id} className="flex flex-wrap gap-2 items-center">
        <span className="grow break-all">{options.find(item => item.id === id)?.name || id}</span>
        <button type="button" className="sa-action" disabled={!index} onClick={() => moveUp(index)}>Move up</button>
        <button type="button" className="sa-action" onClick={() => onChange(selected.filter(value => value !== id))}>Remove</button>
      </li>)}
    </ol>
  </div>;
}
