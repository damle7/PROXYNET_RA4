export default function FormField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  type = "text",
  as = "input",
  options = [],
  placeholder,
  autoComplete,
  inputMode,
  maxLength,
  required = false,
  disabled = false,
}) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const sharedProps = {
    id,
    name,
    value,
    onChange,
    onBlur,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy,
    required,
    disabled,
  };

  return (
    <div className={`form-field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}{!required && <span className="optional-label"> (opcional)</span>}</label>
      {as === "select" ? (
        <select {...sharedProps}>
          <option value="">Selecciona una opción</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : as === "textarea" ? (
        <textarea {...sharedProps} placeholder={placeholder} maxLength={maxLength} rows={4}></textarea>
      ) : (
        <input {...sharedProps} type={type} placeholder={placeholder} autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength} />
      )}
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
