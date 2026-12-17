
function StatCard({ title, value, unit, change, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 font-medium">{title}</p>

        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl font-bold text-[#102A43]">
          {value}
          <span className="text-sm font-medium text-slate-500 ml-1">
            {unit}
          </span>
        </h3>

        <p className="text-xs text-slate-500 mt-2">{change}</p>
      </div>
    </div>
  );
}

export default StatCard;
