
import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function EnergyChart({ assetId }) {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!assetId) return;

    setLoading(true);
    setError(null);

    fetch(
      `http://127.0.0.1:8000/api/assets/${assetId}/readings/?limit=200`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch energy readings");
        }
        return response.json();
      })
      .then((data) => {
        setReadings(data.readings);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [assetId]);

  if (loading) {
    return <p className="p-6 text-slate-500">Loading energy data...</p>;
  }

  if (error) {
    return <p className="p-6 text-red-600">{error}</p>;
  }

  if (readings.length === 0) {
    return <p className="p-6 text-slate-500">No readings available.</p>;
  }

  const chartData = readings.map((reading) => ({
    time: new Date(reading.window_start_utc).toLocaleString(),
    energy: reading.Energy_kWh_15m,
  }));

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h2 className="font-bold text-[#102A43] mb-1">
        Energy Consumption
      </h2>

      <p className="text-sm text-slate-500 mb-5">
        15-minute energy readings for {assetId}
      </p>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="time"
              tick={false}
              label={{
                value: "Time",
                position: "insideBottom",
                offset: -5,
              }}
            />

            <YAxis
              label={{
                value: "Energy (kWh)",
                angle: -90,
                position: "insideLeft",
              }}
            />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="energy"
              stroke="#0D9488"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default EnergyChart;
