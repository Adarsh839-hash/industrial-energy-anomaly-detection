
import {
  LayoutDashboard,
  Factory,
  TrendingUp,
  AlertTriangle,
  BarChart3,
  Zap,
} from "lucide-react";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Assets", icon: Factory },
  { name: "Forecasting", icon: TrendingUp },
  { name: "Anomalies", icon: AlertTriangle },
  { name: "Analytics", icon: BarChart3 },
];

function Sidebar({activePage, onNavigate, isOpen }) {
  return (
        <aside
            className={`fixed inset-y-0 left-0 z-40 w-64 min-h-screen bg-[#102A43] text-white flex flex-col p-5 transform transition-transform duration-300 md:static md:translate-x-0 ${
                isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        >
      {/* Logo */}
      <div className="flex items-center gap-3 mb-12">
        <div className="bg-teal-500 p-2 rounded-lg">
          <Zap size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold">Energy Guard</h1>
          <p className="text-xs text-slate-400">Industrial Intelligence</p>
        </div>
      </div>

      {/* Navigation */}
      <p className="text-xs uppercase tracking-wider text-slate-400 mb-4">
        Main Menu
      </p>

      <nav className="space-y-2">
        {navigation.map((item, index) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              onClick={() => onNavigate(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                activePage === item.name
                    ? "bg-teal-500 text-white"
                    : "text-slate-300 hover:bg-[#1E3A5F]"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto border-t border-slate-600 pt-5">
        <p className="text-xs text-slate-400">Energy Guard</p>
        <p className="text-xs text-slate-500 mt-1">
          Industrial Monitoring System
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
