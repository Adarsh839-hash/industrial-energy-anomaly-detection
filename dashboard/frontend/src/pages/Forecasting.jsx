
import {
  Target,
  Activity,
  TrendingUp,
  Brain,
} from "lucide-react";

import EnergyChart from "../components/EnergyChart";

function Forecasting() {
  return (
    <main className="p-8">
      {/* Page heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Energy Forecasting
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Analyze predicted energy consumption and forecasting performance.
        </p>
      </div>

      {/* Model performance KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-7">
        <MetricCard
          title="Mean Absolute Error"
          value="0.64"
          unit="kWh"
          description="Average absolute prediction error"
          icon={Target}
        />

        <MetricCard
          title="Root Mean Squared Error"
          value="1.58"
          unit="kWh"
          description="Penalizes larger prediction errors"
          icon={Activity}
        />

        <MetricCard
          title="R² Score"
          value="0.88"
          unit=""
          description="Coefficient of determination"
          icon={TrendingUp}
        />

        <MetricCard
          title="Model"
          value="Random Forest"
          unit=""
          description="Forecasting algorithm"
          icon={Brain}
        />
      </div>

      {/* Actual vs predicted chart */}
      <div className="mb-7">
        <EnergyChart />
      </div>

      {/* Model information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-bold text-[#102A43] mb-4">
            Model Information
          </h3>

          <div className="space-y-4 text-sm">
            <InfoRow label="Algorithm" value="Random Forest Regressor" />
            <InfoRow label="Asset" value="p_b (demonstration)" />
            <InfoRow label="Prediction interval" value="15 minutes" />
            <InfoRow label="Input features" value="Lag 1, Lag 4, Lag 96" />
            <InfoRow label="Training approach" value="Chronological split" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-bold text-[#102A43] mb-4">
            Understanding Model Performance
          </h3>

          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-700">MAE</p>
              <p className="text-sm text-slate-500 mt-1">
                Average magnitude of prediction errors, in kWh.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">RMSE</p>
              <p className="text-sm text-slate-500 mt-1">
                Gives greater weight to larger prediction errors.
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-700">R² Score</p>
              <p className="text-sm text-slate-500 mt-1">
                Measures how much variation in energy consumption
                is explained by the model.
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-6 text-center">
        Energy Guard · Demonstration dashboard · Sample chart data;
        model metrics shown for p_b test evaluation.
      </p>
    </main>
  );
}

function MetricCard({ title, value, unit, description, icon: Icon }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <div className="p-2 rounded-lg bg-teal-100 text-teal-600">
          <Icon size={20} />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-[#102A43] mt-4">
        {value}
        <span className="text-sm font-medium text-slate-500 ml-1">
          {unit}
        </span>
      </h3>

      <p className="text-xs text-slate-500 mt-2">{description}</p>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-[#102A43] text-right">{value}</span>
    </div>
  );
}

export default Forecasting;
