export default function StatCard({ title, amount, icon, colorClass, subtitle }) {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Math.abs(amount));

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-slate-500">{title}</span>
        <span className={`text-2xl`}>{icon}</span>
      </div>
      <div className={`text-2xl font-bold ${colorClass}`}>
        {amount < 0 ? '-' : ''}{formatted}
      </div>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
  );
}
