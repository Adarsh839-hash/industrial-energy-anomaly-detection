
import { useEffect, useState } from "react";

import {
  Zap,
  Factory,
  Activity,
  TrendingUp,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import StatCard from "../components/StatCard";

function Overview() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dailyData, setDailyData] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [chartError, setChartError] = useState("");

  // Fetch dashboard summary
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/dashboard/summary/"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard summary");
        }

        const data = await response.json();
        setSummary(data);

      } catch (err) {
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  // Fetch plant-wide daily energy consumption
  useEffect(() => {
    const fetchDailyEnergy = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/analytics/daily-energy/"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch daily energy data");
        }

        const data = await response.json();

        if (!Array.isArray(data.results)) {
          throw new Error("Invalid daily energy response");
        }

        const formattedData = data.results.map((item) => ({
          date: item.date,
          energy: Number(item.total_energy_kwh),
        }));

        setDailyData(formattedData);

      } catch (err) {
        setChartError(err.message);

      } finally {
        setChartLoading(false);
      }
    };

    fetchDailyEnergy();
  }, []);

  // Format numbers
  const formatNumber = (value) =>
    Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  return (
    <main className="p-4 sm:p-6 lg:p-8">

      {/* Page heading */}
      <div className="mb-7">
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#102A43]">
          Energy Overview
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Monitor industrial energy performance.
        </p>
      </div>

      {/* Summary error */}
      {error && (
        <p className="text-sm text-red-600 mb-4">
          Unable to load dashboard data: {error}
        </p>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5 mb-7">

        <StatCard
          title="Total Energy Consumption"
          value={
            loading
              ? "..."
              : summary
              ? formatNumber(summary.total_energy_kwh)
              : "--"
          }
          unit="kWh"
          change="Across available reliable readings"
          icon={Zap}
          color="bg-teal-100 text-teal-600"
        />

        <StatCard
          title="Monitored Assets"
          value={
            loading
              ? "..."
              : summary?.total_assets ?? "--"
          }
          unit="Units"
          change="Assets with available data"
          icon={Factory}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Reliable Readings"
          value={
            loading
              ? "..."
              : summary
              ? formatNumber(summary.total_reliable_readings)
              : "--"
          }
          unit="Records"
          change="Valid 15-minute readings"
          icon={Activity}
          color="bg-orange-100 text-orange-600"
        />

        <StatCard
          title="Forecast"
          value="Pending"
          unit=""
          change="ML model integration pending"
          icon={TrendingUp}
          color="bg-purple-100 text-purple-600"
        />

      </div>

      {/* Plant-wide energy chart */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm mb-7">

        <h2 className="font-bold text-[#102A43]">
          Plant-wide Energy Consumption
        </h2>

        <p className="text-sm text-slate-500 mt-1 mb-5">
          Daily energy consumption across all monitored assets
        </p>

        {chartLoading ? (
          <p className="text-sm text-slate-500 py-10 text-center">
            Loading energy analytics...
          </p>

        ) : chartError ? (
          <p className="text-sm text-red-600 py-10 text-center">
            {chartError}
          </p>

        ) : dailyData.length === 0 ? (
          <p className="text-sm text-slate-500 py-10 text-center">
            No energy data available.
          </p>

        ) : (
          <div className="h-80 w-full">

            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailyData}
                margin={{
                  top: 10,
                  right: 15,
                  left: 10,
                  bottom: 10,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#E2E8F0"
                />

                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                />

                <YAxis
                  tick={{ fontSize: 12 }}
                  label={{
                    value: "Energy (kWh)",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />

                <Tooltip
                  formatter={(value) => [
                    `${formatNumber(value)} kWh`,
                    "Energy Consumption",
                  ]}
                />

                <Bar
                  dataKey="energy"
                  name="Energy (kWh)"
                  fill="#14B8A6"
                  radius={[5, 5, 0, 0]}
                />

              </BarChart>
            </ResponsiveContainer>

          </div>
        )}

      </div>

      {/* System status */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">

        <h3 className="font-bold text-[#102A43] mb-3">
          System Status
        </h3>

        <p className="text-sm text-slate-600">
          {loading
            ? "Connecting to Energy Guard backend..."
            : error
            ? "Backend data could not be loaded."
            : `Successfully monitoring ${summary?.total_assets ?? 0} assets with ${formatNumber(summary?.total_reliable_readings ?? 0)} reliable readings.`
          }
        </p>

      </div>

      {/* Footer */}
      <p className="text-xs text-slate-400 mt-6 text-center">
        Energy Guard · Industrial Energy Monitoring System
      </p>

    </main>
  );
}

export default Overview;
