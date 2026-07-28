import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import { ProtectedRoute } from "./ProtectedRoute";
import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { SignupPage } from "../pages/SignupPage";
import { AppShell } from "../components/layout/AppShell";
import { WorkspaceDashboardPage } from "../pages/WorkspaceDashboardPage";
import { ProjectsIndexPage } from "../pages/ProjectsIndexPage";
import { ProjectDashboardPage } from "../pages/ProjectDashboardPage";
import { KanbanBoardPage } from "../pages/KanbanBoardPage";
import { TaskDetailPage } from "../pages/TaskDetailPage";
import { AICodeReviewPage } from "../pages/AICodeReviewPage";
import { AITaskGeneratorPage } from "../pages/AITaskGeneratorPage";
import { WeeklyReportsPage } from "../pages/WeeklyReportsPage";
import { TeamMembersPage } from "../pages/TeamMembersPage";
import { SettingsPage } from "../pages/SettingsPage";
import { AdminDashboardPage } from "../pages/AdminDashboardPage";

function AppHomeRedirect() {
  const workspaces = useAuthStore((state) => state.workspaces);

  if (!workspaces.length) {
    return <Navigate to="/" replace />;
  }

  return <Navigate to={`/app/${workspaces[0].id}`} replace />;
}

function WorkspaceLayout() {
  const { workspaceId } = useParams();
  if (!workspaceId) {
    return <Navigate to="/app" replace />;
  }

  return (
    <AppShell>
      <Routes>
        <Route index element={<WorkspaceDashboardPage />} />
        <Route path="projects" element={<ProjectsIndexPage />} />
        <Route path="projects/:projectId" element={<ProjectDashboardPage />} />
        <Route path="projects/:projectId/board" element={<KanbanBoardPage />} />
        <Route path="tasks/:taskId" element={<TaskDetailPage />} />
        <Route path="ai/code-review" element={<AICodeReviewPage />} />
        <Route path="ai/task-generator" element={<AITaskGeneratorPage />} />
        <Route path="ai/task-generator/:projectId" element={<AITaskGeneratorPage />} />
        <Route path="reports" element={<WeeklyReportsPage />} />
        <Route path="team" element={<TeamMembersPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="admin" element={<AdminDashboardPage />} />
      </Routes>
    </AppShell>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppHomeRedirect />} />
        <Route path="/app/:workspaceId/*" element={<WorkspaceLayout />} />
      </Route>
    </Routes>
  );
}
