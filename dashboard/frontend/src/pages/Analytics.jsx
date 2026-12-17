import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { TrendingUp, Zap, Factory } from "lucide-react";


const assetData = [
  { name: "Gas Turbine", value: 45 },
  { name: "Compressor", value: 30 },
  { name: "Cooling Pump", value: 15 },
  { name: "Other", value: 10 },
];

const COLORS = ["#14B8A6", "#3B82F6", "#F59E0B", "#8B5CF6"];

function Analytics() {
    const [assetData, setAssetData] = useState([]);
    const [totalAssets, setTotalAssets] = useState(0);
    const [weeklyData, setWeeklyData] = useState([]);
    const [averageDailyUsage, setAverageDailyUsage] = useState(0);

    useEffect(() => {
    fetch("http://127.0.0.1:8000/api/assets/comparison/")
        .then((response) => response.json())
        .then((data) => {
            setTotalAssets(data.total_assets);
        const formattedData = data.results.map((asset) => ({
            name: asset.asset_id,
            value: asset.total_energy_kwh,
        }));
    
    fetch("http://127.0.0.1:8000/api/analytics/daily-energy/")
        .then((response) => response.json())
        .then((data) => {
            const formattedData = data.results.map((item) => ({
            day: item.date.slice(5),
            energy: item.total_energy_kwh,
            }));

            setWeeklyData(formattedData);

            const totalEnergy = formattedData.reduce(
            (sum, item) => sum + item.energy,
            0
            );

            setAverageDailyUsage(totalEnergy / formattedData.length);
        })
        .catch((error) =>
            console.error("Error fetching daily energy:", error)
        );
        setAssetData(formattedData);
        })
        .catch((error) => console.error("Error fetching asset data:", error));
    }, []);
  return (
    <main className="p-8">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Energy Analytics
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Explore historical consumption trends and asset-wise energy usage.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
        <SummaryCard
            title="Weekly Consumption"
            value={weeklyData.reduce((sum, item) => sum + item.energy, 0).toFixed(2)}
            unit="kWh"
            icon={Zap}
            />

        <SummaryCard
        title="Average Daily Usage"
        value={averageDailyUsage.toFixed(2)}
        unit="kWh"
        icon={TrendingUp}
        />

        <SummaryCard
        title="Analyzed Assets"
        value={totalAssets}
        unit="Units"
        icon={Factory}
        />
      </div>

      {/* Weekly consumption chart */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mb-7">
        <h2 className="font-bold text-[#102A43]">
          Weekly Energy Consumption
        </h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Daily energy consumption across the plant
        </p>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="energy"
                name="Energy (kWh)"
                fill="#14B8A6"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Asset distribution */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-bold text-[#102A43]">
          Asset-wise Energy Distribution
        </h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Actual energy consumption share across monitored assets
        </p>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={assetData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={110}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {assetData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-6 text-center">
        Energy Guard · Industrial Energy Analytics
      </p>
    </main>
  );
}

function SummaryCard({ title, value, unit, icon: Icon }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{title}</p>
        <Icon size={21} className="text-teal-600" />
      </div>

      <h2 className="text-2xl font-bold text-[#102A43] mt-4">
        {value}
        <span className="text-sm font-medium text-slate-500 ml-1">
          {unit}
        </span>
      </h2>
    </div>
  );
}

export default Analytics;
