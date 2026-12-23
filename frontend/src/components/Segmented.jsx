// A row of choices where exactly one is picked
const Segmented = ({ label, name, options, value, onChange }) => (
  <fieldset>
    <legend className="text-sm text-soft mb-2">{label}</legend>
    <div className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-xl bg-black/35">
      {options.map((option) => (
        <label
          key={option.value}
          className="min-h-11 px-2 grid place-items-center rounded-lg cursor-pointer font-medium text-soft transition-colors duration-200 hover:text-ink has-checked:bg-blood has-checked:text-white has-checked:shadow-[0_2px_18px_#c01f3066] has-focus-visible:outline-2 has-focus-visible:outline-moon"
        >
          <input type="radio" name={name} className="sr-only" checked={value === option.value} onChange={() => onChange(option.value)} />
          {option.label}
        </label>
      ))}
    </div>
  </fieldset>
);

export default Segmented;
