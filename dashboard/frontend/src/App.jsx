
import { useState } from "react";

import Overview from "./pages/Overview";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Assets from "./pages/Assets";
import Forecasting from "./pages/Forecasting";
import Anomalies from "./pages/Anomalies";
import Analytics from "./pages/Analytics";

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page);
          setIsSidebarOpen(false);
        }}
        isOpen={isSidebarOpen}
      />

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0 w-full overflow-x-hidden">
        <Header
          activePage={activePage}
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {activePage === "Overview" && <Overview />}
        {activePage === "Assets" && <Assets />}
        {activePage === "Forecasting" && <Forecasting />}
        {activePage === "Anomalies" && <Anomalies />}
        {activePage === "Analytics" && <Analytics />}
      </div>
    </div>
  );
}

export default App;
