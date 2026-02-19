export default function StatCard({ icon, value, label, color = 'blue' }) {
  const colors = {
    blue: '#dbeafe',
    green: '#d1fae5',
    orange: '#fef3c7',
    purple: '#ede9fe',
    indigo: '#eef2ff',
  };
  return (
    <div className="stat-card">
      <div className="stat-icon-wrap" style={{ background: colors[color] || colors.blue }}>
        {icon}
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
