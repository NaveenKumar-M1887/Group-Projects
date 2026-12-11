import { Link, Outlet, useNavigate } from "react-router-dom";
import { clearSession, getSession } from "../../Components/auth";

export default function AdminLayout() {
  const navigate = useNavigate();
  const account = getSession()?.account;
  const logout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return <div className="min-h-screen bg-slate-100 text-slate-900">
    <nav className="flex flex-wrap items-center gap-4 bg-slate-900 px-6 py-4 text-sm text-white">
      <Link className="mr-auto text-lg font-bold" to="/admin/admindashboard">Admin Console</Link>
      <Link to="/admin/admindashboard">Dashboard</Link>
      <Link to="/admin/projects">Projects</Link>
      <Link to="/admin/userdetails">Users</Link>
      <Link to="/admin/teams">Teams</Link>
      <Link to="/admin/tasks">Tasks</Link>
      <Link to="/admin/settings">Settings</Link>
      <span className="hidden text-slate-300 sm:inline">{account?.name || "Admin"}</span>
      <button type="button" onClick={logout} className="rounded bg-slate-700 px-3 py-1">Log out</button>
    </nav>
    <main className="mx-auto max-w-7xl p-6"><Outlet /></main>
  </div>;
}
