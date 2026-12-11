import { useEffect, useState } from "react";
import API from "../../Components/api";

export default function UserTeam() {
  const [teams, setTeams] = useState([]); const [error, setError] = useState("");
  useEffect(() => { API.get("/api/teams/my").then((response) => setTeams(response.data.data || [])).catch((requestError) => setError(requestError.response?.data?.message || "Unable to load your Teams")); }, []);
  return <section><p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">User workspace</p><h1 className="mt-2 text-3xl font-bold">My Teams</h1><p className="mt-2 text-slate-500">View the active Teams assigned to your account and their members.</p>{error && <p className="mt-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}<div className="mt-6 grid gap-4 md:grid-cols-2">{teams.length ? teams.map((team) => <article className="rounded-xl bg-white p-5 shadow-sm" key={team._id}><h2 className="text-xl font-semibold">{team.name}</h2><p className="mt-2 text-slate-600">{team.description || "No description"}</p><h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-slate-500">Members</h3><ul className="mt-2 divide-y">{team.members?.map((member) => <li className="py-2" key={member._id}><span className="font-medium">{member.name}</span><span className="ml-2 text-sm text-slate-500">{member.email}</span></li>)}</ul></article>) : <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">You are not assigned to an active Team yet.</div>}</div></section>;
}
