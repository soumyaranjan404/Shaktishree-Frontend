// src/pages/dashboard/AllIncidentDashboard/IncidentDashboard.jsx
import {
  FaUsers,
  FaExclamationTriangle,
  FaClock,
  FaChartLine,
} from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import { getDashboardCard } from "../../../services/DashboardCard";

const gradients = {
  users:
    "radial-gradient(circle at center, #7fd3ff 0%, #3a9dde 40%, #0d5a97 85%)",
  incidents:
    "radial-gradient(circle at center, #ff8a8a 0%, #ff4e4e 45%, #b32121 85%)",
  avgReport:
    "radial-gradient(circle at center, #19efc7ff 0%, #048970ff 45%, #045291ff 95%)",
  avgResolution:
    "radial-gradient(circle at center, #ffe79d 0%, #ffbf47 40%, #d98700 90%)",
};




const titleColors = {
  users: "#ffffff",         // light mint matching users gradient
  incidents: "#fff",     // soft red/pink
  avgReport: "#fffff",     // aqua green/blue
  avgResolution: "#ffff"  // warm orange/yellow
};

// Single neon card
const NeoStatCard = ({ title, value, icon: Icon, gradientKey }) => {
  const gradient = gradients[gradientKey];
  const titleColor = titleColors[gradientKey];

  return (
    <div className="neo-stat-card">
      <div className="neo-stat-gradient" style={{ backgroundImage: gradient }} />
      <div className="neo-stat-orb" />

      <div className="neo-stat-content">
        <div>
          <p
            className="neo-stat-label font-semibold"
            style={{ color: titleColor }}
          >
            {title}
          </p>

          <div className="neo-stat-value">{value}</div>
        </div>

        <div className="neo-stat-icon-wrap">
          {Icon && <Icon size={35} className="text-slate-50" />}
        </div>
      </div>
    </div>
  );
};


const IncidentDashboard = () => {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboardCard"],
    queryFn: getDashboardCard,
    select: (response) => response.data.dashboardData,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  });

  if (isError) {
    return (
      <div className="card-box p-4 text-center text-red-600 font-semibold">
        Error loading dashboard data: {error?.message || "Unknown error"}
      </div>
    );
  }

  const cards = [
    {
      key: "registerCount",
      title: "Registered Users",
      icon: FaUsers,
      gradientKey: "users",
    },
    {
      key: "reportIncidentCount",
      title: "Incident Reports",
      icon: FaExclamationTriangle,
      gradientKey: "incidents",
    },
    {
      key: "speakOutCirclePostCount",
      title: "Average Report incident (Per Month)",
      icon: FaChartLine,
      gradientKey: "avgReport",
    },
    {
      key: "safetyCheckInCount",
      title: "Average Incident Resolution (In Day's)",
      icon: FaClock,
      gradientKey: "avgResolution",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((c) => (
        <NeoStatCard
          key={c.key}
          title={c.title}
          value={isLoading ? 0 : data?.[c.key] || 0}
          icon={c.icon}
          gradientKey={c.gradientKey}
        />
      ))}
    </div>
  );
};

export default IncidentDashboard;
