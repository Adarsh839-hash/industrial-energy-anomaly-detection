
import {
  AlertTriangle,
  Activity,
  Clock,
  ShieldAlert,
} from "lucide-react";

function Anomalies() {
  return (
    <main className="p-8">
      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#102A43]">
          Anomaly Monitoring
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Identify unusual energy consumption patterns across industrial assets.
        </p>
      </div>

      {/* Development status */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 mb-7">
        <div className="flex items-start gap-4">
          <div className="bg-orange-100 p-3 rounded-lg">
            <ShieldAlert className="text-orange-600" size={25} />
          </div>

          <div>
            <h2 className="font-bold text-orange-800">
              Anomaly Detection Under Development
            </h2>
            <p className="text-sm text-orange-700 mt-2">
              The anomaly detection module has not yet been implemented.
              Detection logic and validation are pending.
            </p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
        <StatusCard
          title="Detection Status"
          value="Not Active"
          icon={Activity}
        />

        <StatusCard
          title="Detection Method"
          value="Under Development"
          icon={AlertTriangle}
        />

        <StatusCard
          title="Validated Alerts"
          value="0"
          icon={Clock}
        />
      </div>

      {/* Future detection workflow */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-7">
        <h2 className="font-bold text-[#102A43] mb-2">
          Planned Detection Workflow
        </h2>

        <p className="text-sm text-slate-500 mb-6">
          Proposed approach for identifying unusual energy consumption.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            "Actual Energy Reading",
            "Forecasted Energy",
            "Calculate Prediction Residual",
            "Evaluate Anomaly Threshold",
          ].map((step, index) => (
            <div
              key={step}
              className="bg-slate-50 border border-slate-200 rounded-lg p-4"
            >
              <p className="text-xs font-semibold text-teal-600 mb-2">
                STEP 0{index + 1}
              </p>
              <p className="text-sm font-medium text-[#102A43]">
                {step}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Alert history placeholder */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-bold text-[#102A43] mb-2">
          Alert History
        </h2>

        <div className="text-center py-10">
          <AlertTriangle
            size={35}
            className="text-slate-300 mx-auto mb-3"
          />

          <p className="font-semibold text-slate-600">
            No validated anomaly records
          </p>

          <p className="text-sm text-slate-400 mt-2">
            This section will display detected and investigated events
            after the anomaly detection module is implemented.
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-6 text-center">
        Energy Guard · Anomaly detection module under development
      </p>
    </main>
  );
}

function StatusCard({ title, value, icon: Icon }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{title}</p>
        <Icon size={21} className="text-orange-500" />
      </div>

      <h3 className="text-xl font-bold text-[#102A43] mt-4">
        {value}
      </h3>
    </div>
  );
}

export default Anomalies;
