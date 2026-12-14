export default function FormField({ label, error, className = '', htmlFor, children }) {
  return (
    <div className={`form-field ${className}`}>
      {label && <label htmlFor={htmlFor}>{label}</label>}
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
