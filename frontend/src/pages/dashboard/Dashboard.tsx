import Overview from "./sections/Overview";
import ProjectsOverview from "./sections/ProjectsOverview";
import RecentActivity from "./sections/RecentActivity";

function Dashboard() {
  return (
    <div className="space-y-8">

      {/* Overview */}
      <Overview />

      {/* Projects */}
      <ProjectsOverview />

      {/* Recent Activity */}
      <RecentActivity />

    </div>
  );
}

export default Dashboard;