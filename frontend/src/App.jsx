import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProtectedRoute from "./Components/ProtectedRoute";
import { getSession } from "./Components/auth";
import AdminLayout from "./pages/Admin/AdminLayout";
import AdminDashboard from "./pages/Admin/admindashboard";
import AdminSettings from "./pages/Admin/settings";
import UserDetails from "./pages/Admin/userdetails";
import UserLayout from "./pages/User/UserLayout";
import UserTeam from "./pages/User/team";
import AdminTeams from "./pages/Admin/teams";
import Tasks from "./pages/Tasks";
import Settings from "./pages/Settings";

const LandingRedirect = () => {
  const session = getSession();
  return <Navigate to={!session ? "/login" : session.role === "admin" ? "/admin/admindashboard" : "/user/dashboard"} replace />;
};

function App() {
  return <BrowserRouter>
    <Routes>
      <Route path="/" element={<LandingRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="admindashboard" replace />} />
          <Route path="admindashboard" element={<AdminDashboard />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="userdetails" element={<UserDetails />} />
          <Route path="teams" element={<AdminTeams />} />
          <Route path="projects" element={<Projects />} />
          <Route path="tasks" element={<Tasks />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="user" />}>
        <Route path="/user" element={<UserLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="team" element={<UserTeam />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="/Admin/*" element={<Navigate to="/admin/admindashboard" replace />} />
      <Route path="/Dashboard" element={<Navigate to="/user/dashboard" replace />} />
      <Route path="/Projects" element={<Navigate to="/user/projects" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>;
}

export default App;
