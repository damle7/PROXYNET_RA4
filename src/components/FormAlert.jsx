export default function FormAlert({ tone = "info", title, children }) {
  return (
    <div className={`form-alert form-alert-${tone}`} role={tone === "error" ? "alert" : "status"} aria-live="polite">
      {title && <strong>{title}</strong>}
      {children && <div>{children}</div>}
    </div>
  );
}
