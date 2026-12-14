export default function PortalPage({ label, title, action, children }) {
  return (
    <div className="portal-page">
      {label && <p className="section-label">{label}</p>}
      {title && <h2 className="section-title">{title}</h2>}
      {action}
      {children}
    </div>
  );
}
