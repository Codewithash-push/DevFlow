
import { Routes, Route } from "react-router-dom";

// Landing Page Components
import Navbar from "./components/navigation/Navbar";
import Hero from "./components/hero/Hero";
import ProductOverview from "./components/product/ProductOverview";
import Features from "./components/features/Features";
import GitHubSection from "./components/github/GitHubSection";
import AISection from "./components/ai/AISection";
import AnalyticsSection from "./components/analytics/AnalyticsSection";
import CTASection from "./components/cta/CTASection";
import Footer from "./components/footer/Footer";

// Dashboard Pages
import Dashboard from "./pages/dashboard/Dashboard";
import Projects from "./pages/projects/Projects";
import ProjectDetail from "./pages/projects/ProjectDetail";
import Tasks from "./pages/tasks/Tasks";
import Issues from "./pages/issues/Issues";
import GitHub from "./pages/github/GitHub";
import AI from "./pages/ai/AI";
import Analytics from "./pages/analytics/Analytics";
import Settings from "./pages/settings/Settings";
import Notifications from "./pages/notifications/Notifications";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import EmailVerification from "./pages/auth/EmailVerification";
import GitHubAuthCallback from "./pages/auth/GitHubAuthCallback.tsx";

// Layout and Route Protection
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

function LandingPage() {
  return (
    <main className="min-h-screen bg-bg-main">
      <Navbar />
      <Hero />
      <ProductOverview />
      <Features />
      <GitHubSection />
      <AISection />
      <AnalyticsSection />
      <CTASection />
      <Footer />
    </main>
  );
}

function App() {
  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* Authentication Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      <Route
        path="/verify-email"
        element={<EmailVerification />}
      />

      {/* GitHub OAuth Callback - Public Route */}
      <Route
        path="/auth/github/callback"
        element={<GitHubAuthCallback />}
      />

      {/* Protected Dashboard Application */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          {/* Projects */}
          <Route
            path="/projects"
            element={<Projects />}
          />

          <Route
            path="/projects/:projectId"
            element={<ProjectDetail />}
          />

          {/* Tasks and Issues */}
          <Route
            path="/tasks"
            element={<Tasks />}
          />

          <Route
            path="/issues"
            element={<Issues />}
          />

          {/* GitHub and AI */}
          <Route
            path="/github"
            element={<GitHub />}
          />

          <Route
            path="/ai"
            element={<AI />}
          />

          {/* Analytics */}
          <Route
            path="/analytics"
            element={<Analytics />}
          />

          {/* Notifications and Settings */}
          <Route
            path="/notifications"
            element={<Notifications />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
