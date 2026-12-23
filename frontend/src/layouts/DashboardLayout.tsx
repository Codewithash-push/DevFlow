
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../pages/dashboard/components/Sidebar";
import Topbar from "../pages/dashboard/components/Topbar";
import { WorkspaceProvider } from "../context/WorkspaceContext";

function DashboardLayoutContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full relative z-10 bg-black/5 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col h-screen relative">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function DashboardLayout() {
  return (
    <WorkspaceProvider>
      <DashboardLayoutContent />
    </WorkspaceProvider>
  );
}

export default DashboardLayout;
