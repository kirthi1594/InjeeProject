export default function Topbar({ title, actions }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="page-title">{title}</span>
      </div>
      {actions && <div className="topbar-actions">{actions}</div>}
    </header>
  );
}
