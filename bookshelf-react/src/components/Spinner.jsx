export default function Spinner({ text = 'Loading…' }) {
  return (
    <div className="loading-box">
      <div className="spinner" />
      {text && <p className="text-muted mt-2" style={{ fontSize: '.85rem' }}>{text}</p>}
    </div>
  );
}

export function SpinnerInline() {
  return <div className="spinner spinner-sm" />;
}
