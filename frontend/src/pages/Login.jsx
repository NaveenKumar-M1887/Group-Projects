import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../Components/api";
import { getSession, saveSession } from "../Components/auth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session) navigate(session.role === "admin" ? "/admin/admindashboard" : "/user/dashboard", { replace: true });
  }, [navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await API.post("/api/auth/login", form);
      const session = saveSession(response.data);
      const requestedPath = location.state?.from;
      const defaultPath = session.role === "admin" ? "/admin/admindashboard" : "/user/dashboard";
      navigate(requestedPath || defaultPath, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
    <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Project Desk</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Welcome back</h1>
      <p className="mt-2 text-slate-500">Sign in to continue to your workspace.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block text-sm font-semibold">Email
          <input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required autoComplete="email" />
        </label>
        <label className="block text-sm font-semibold">Password
          <input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required autoComplete="current-password" />
        </label>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Need a User account? <Link className="font-semibold text-indigo-600" to="/register">Register here</Link></p>
    </section>
  </main>;
}
