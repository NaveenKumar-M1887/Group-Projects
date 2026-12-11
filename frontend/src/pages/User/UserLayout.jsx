import { Link, Outlet, useNavigate } from "react-router-dom";
import { clearSession, getSession } from "../../Components/auth";

export default function UserLayout() {
  const navigate = useNavigate();
  const account = getSession()?.account;
  const logout = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return <div className="min-h-screen bg-slate-100 text-slate-900">
    <nav className="flex flex-wrap items-center gap-4 bg-slate-900 px-6 py-4 text-sm text-white">
      <Link className="mr-auto text-lg font-bold" to="/user/dashboard">Project Desk</Link>
      <Link to="/user/dashboard">Dashboard</Link>
      <Link to="/user/projects">Projects</Link>
      <Link to="/user/team">My Team</Link>
      <Link to="/user/tasks">Tasks</Link>
      <Link to="/user/settings">Settings</Link>
      <span className="hidden text-slate-300 sm:inline">{account?.name || "User"}</span>
      <button type="button" onClick={logout} className="rounded bg-slate-700 px-3 py-1">Log out</button>
    </nav>
    <main className="mx-auto max-w-6xl p-6"><Outlet /></main>
  </div>;
}
