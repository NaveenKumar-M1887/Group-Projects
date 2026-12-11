import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../Components/api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", age: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await API.post("/api/auth/register", { ...form, age: Number(form.age) });
      setMessage("Account created. Redirecting to login...");
      window.setTimeout(() => navigate("/login", { replace: true, state: { email: form.email } }), 500);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create the account.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
    <section className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Project Desk</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">Create a User account</h1>
      <p className="mt-2 text-slate-500">Admin accounts are created separately through the secure backend bootstrap command.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold sm:col-span-2">Name
          <input className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength="3" required autoComplete="name" />
        </label>
        <label className="block text-sm font-semibold sm:col-span-2">Email
          <input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required autoComplete="email" />
        </label>
        <label className="block text-sm font-semibold">Age
          <input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="number" min="18" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} required />
        </label>
        <label className="block text-sm font-semibold">Password
          <input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="password" minLength="8" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required autoComplete="new-password" />
        </label>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
        {message && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700 sm:col-span-2">{message}</p>}
        <button disabled={loading} className="rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60 sm:col-span-2">{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link className="font-semibold text-indigo-600" to="/login">Sign in</Link></p>
    </section>
  </main>;
}
