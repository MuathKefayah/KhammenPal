export function Choice({ title, options, value, onChange }) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="bar">
        {options.map(([id, label]) => (
          <button key={id} aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>
        ))}
      </div>
    </fieldset>
  );
}
