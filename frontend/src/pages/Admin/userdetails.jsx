import { useCallback, useEffect, useState } from "react";
import API from "../../Components/api";
import { getSession } from "../../Components/auth";

export default function UserDetails() {
  const currentUserId = getSession()?.id;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try { const response = await API.get("/api/users/getusers"); setUsers(response.data.data || []); } catch (requestError) { setError(requestError.response?.data?.message || "Unable to load Users"); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const changeRole = async (user, role) => {
    if (user.id === currentUserId || !window.confirm(`Change ${user.name}'s role to ${role}?`)) return;
    try { await API.patch(`/api/admin/users/${user.id}/role`, { role }); setMessage(`${user.name}'s role updated.`); await load(); } catch (requestError) { setError(requestError.response?.data?.message || "Unable to update role"); }
  };

  return <section><p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Admin workspace</p><h1 className="mt-2 text-3xl font-bold">Users</h1><p className="mt-2 text-slate-500">Review registered accounts and manage roles. Your own role cannot be changed here.</p>{error && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message && <p className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}{loading ? <p className="mt-8 text-slate-500">Loading Users...</p> : users.length ? <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="border-b border-slate-200 bg-slate-50"><tr><th className="px-4 py-3 font-semibold">Name</th><th className="px-4 py-3 font-semibold">Email</th><th className="px-4 py-3 font-semibold">Age</th><th className="px-4 py-3 font-semibold">Role</th><th className="px-4 py-3 font-semibold">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{users.map((user) => <tr key={user.id}><td className="px-4 py-3 font-medium">{user.name}</td><td className="px-4 py-3">{user.email}</td><td className="px-4 py-3">{user.age}</td><td className="px-4 py-3 capitalize">{user.role}</td><td className="px-4 py-3">{user.id === currentUserId ? <span className="text-xs text-slate-500">Current account</span> : <select aria-label={`Change role for ${user.name}`} className="rounded border border-slate-300 px-2 py-1" value={user.role} onChange={(event) => changeRole(user, event.target.value)}><option value="user">User</option><option value="admin">Admin</option></select>}</td></tr>)}</tbody></table></div> : <div className="mt-6 rounded-xl bg-white p-6 text-slate-500 shadow-sm">No registered Users found.</div>}</section>;
}
