import Dashboard from "../../components/dashboard/Dashboard";
import IncidentDashboard from "./AllIncidentDashboard/IncidentDashboard";
import IncidentReportChart from "./IncidentReportChart/IncidentReportChart";
import SOSDistrictChart from "./SOSDistrictChart/SOSDistrictChart";
import "./SOSDistrictChart/SOSDistrictChart.css";
import BottomIncidentDistrict from "./TopIncidentDistrict/BottomIncidentDistrict";
import IncidentDistrictsChart from "./TopIncidentDistrict/TopIncidentDistrict";
import TrainingConducted from "./TopIncidentDistrict/TrainingConducted";
// import ResolutionStatistics from "./TopIncidentDistrict/ResolutionStatistics";

const DashboardPage = () => {
  return (
    <Dashboard>
      {/* Background that matches header/left menu blue theme */}
      <div className="dashboard-bg px-6 py-6">
        {/* TOP HEADING + CARDS */}
        <div className="mb-2">
          <div className="card-box px-5 mb-4 flex items-center justify-between">
            <h1 className="text-blue-600 text-lg font-bold">
              Dashboard
            </h1>
            <h1 className="text-xl font-semibold  ">
              
            </h1>
            {/* optional icon on right side - leave empty or add home icon */}
          </div>

          {/* top 4 statistic cards */}
          <IncidentDashboard />
        </div>

        {/* MAIN GRID SECTION */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* large SOS chart full width */}
          <div className="xl:col-span-2 card-box p-5">
            <h2 className="text-base font-semibold text-slate-800 mb-3">
              
            </h2>
            <SOSDistrictChart />
          </div>

          {/* left column */}
          <div className="space-y-6">
            <div className="card-box p-5">
              <h2 className="text-base font-semibold text-slate-800 mb-3">
              </h2>
              <IncidentReportChart />
            </div>

            <div className="card-box p-5">
              <h2 className="text-base font-semibold text-slate-800 mb-3">
              </h2>
              <TrainingConducted />
            </div>
          </div>

          {/* right column */}
          <div className="space-y-6">
            <div className="card-box p-5">
              <h2 className="text-base font-semibold text-slate-800 mb-3">
              </h2>
              <IncidentDistrictsChart />
            </div>

            <div className="card-box p-5">
              <h2 className="text-base font-semibold text-slate-800 mb-3">
              </h2>
              <BottomIncidentDistrict />
            </div>

            {/* If you later want resolution stats, just uncomment */}
            {/* <div className="card-box p-5">
              <h2 className="text-base font-semibold text-slate-800 mb-3">
                Resolution Statistics
              </h2>
              <ResolutionStatistics />
            </div> */}
          </div>
        </div>
      </div>
    </Dashboard>
  );
};

export default DashboardPage;
