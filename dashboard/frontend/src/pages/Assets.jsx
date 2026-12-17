
import { useEffect, useState } from "react";
import { Factory, Activity, AlertTriangle } from "lucide-react";
import EnergyChart from "../components/EnergyChart";

function Assets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/assets/")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch assets");
        }
        return response.json();
      })
      .then((data) => {
        setAssets(data);
        setSelectedAsset(data[0]?.asset_id || "");
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <main className="p-4 sm:p-6 lg:p-8">

      {/* Page heading */}
      <div className="mb-7">
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#102A43]">
          Asset Monitoring
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Monitor energy assets and their equipment information.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5 mb-7">

        <SummaryCard
          title="Total Assets"
          value={loading ? "..." : assets.length}
          icon={Factory}
        />

        <SummaryCard
          title="Metered Assets"
          value={
            loading
              ? "..."
              : assets.filter((asset) => asset.is_submeter).length
          }
          icon={Activity}
        />

        <SummaryCard
          title="Other Assets"
          value={
            loading
              ? "..."
              : assets.filter((asset) => !asset.is_submeter).length
          }
          icon={AlertTriangle}
        />

      </div>

      {/* Energy Consumption Chart */}
<div className="mb-7">
  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
    <h2 className="font-bold text-[#102A43]">
      Energy Analytics
    </h2>

    <select
      value={selectedAsset}
      onChange={(e) => setSelectedAsset(e.target.value)}
      className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
    >
      {assets.map((asset) => (
        <option key={asset.asset_id} value={asset.asset_id}>
          {asset.asset_id}
        </option>
      ))}
    </select>
  </div>

  {selectedAsset && (
    <EnergyChart assetId={selectedAsset} />
  )}
</div>

      {/* Asset table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

        <div className="p-6 border-b border-slate-200">
          <h2 className="font-bold text-[#102A43]">
            Industrial Assets
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Asset information retrieved from the database
          </p>
        </div>

        <div className="overflow-x-auto">

          {loading ? (
            <p className="p-6 text-slate-500">
              Loading assets...
            </p>
          ) : error ? (
            <p className="p-6 text-red-600">
              Error: {error}
            </p>
          ) : assets.length === 0 ? (
            <p className="p-6 text-slate-500">
              No assets found.
            </p>
          ) : (

            <table className="min-w-[750px] w-full text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Asset ID</th>
                  <th className="px-6 py-4">Machine Type</th>
                  <th className="px-6 py-4">Manufacturer</th>
                  <th className="px-6 py-4">Meter Model</th>
                  <th className="px-6 py-4">Submeter</th>
                </tr>
              </thead>

              <tbody>

                {assets.map((asset) => (
                  <tr
                    key={asset.asset_id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    <td className="px-6 py-4 font-semibold text-[#102A43]">
                      {asset.asset_id}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {asset.asset_type}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {asset.em_manufacturer || "N/A"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {asset.em_model || "N/A"}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        asset.is_submeter
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {asset.is_submeter ? "Yes" : "No"}
                      </span>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          )}

        </div>
      </div>

      <p className="text-xs text-slate-400 mt-6 text-center">
        Energy Guard · Asset data retrieved from Django REST API
      </p>

    </main>
  );
}


function SummaryCard({ title, value, icon: Icon }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">

      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">
          {title}
        </p>

        <Icon size={21} className="text-teal-600" />
      </div>

      <h2 className="text-2xl font-bold text-[#102A43] mt-3">
        {value}
      </h2>

    </div>
  );
}

export default Assets;
