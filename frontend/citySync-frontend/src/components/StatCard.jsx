export const StatCard = ({ title, value, icon: Icon, trend, trendValue, colorClass }) => {
  return (
    <div className={`glass-card p-6 rounded-3xl relative overflow-hidden group hover-lift transition-all duration-500`}>
      <div className={`absolute -right-6 -top-6 w-32 h-32 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 ${colorClass}`}></div>
      
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colorClass} bg-opacity-10 shadow-inner backdrop-blur-sm border border-white/50`}>
          <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
        </div>
        {trend && (
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${trend === 'up' ? 'text-emerald-600 bg-emerald-50 border-emerald-200' : 'text-red-600 bg-red-50 border-red-200'} shadow-sm`}>
            {trend === 'up' ? '↑' : '↓'} {trendValue}%
          </span>
        )}
      </div>
      
      <div>
        <h4 className="text-slate-500 font-bold text-sm tracking-wide uppercase mb-1">{title}</h4>
        <div className="text-4xl font-black text-slate-800 tracking-tight">{value}</div>
      </div>
    </div>
  );
};

export default StatCard;
