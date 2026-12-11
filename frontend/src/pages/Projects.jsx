import { useCallback, useEffect, useState } from "react";
import { getSession } from "../Components/auth";
import API from "../Components/api";

const emptyProject = { name: "", description: "", deadline: "", status: "planning", team: "", assignedUsers: [] };

const formatDate = (value) => value ? new Date(value).toLocaleDateString() : "No deadline";

export default function Projects() {
  const isAdmin = getSession()?.role === "admin";
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyProject);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const requests = [API.get(isAdmin ? "/api/projects" : "/api/projects/my")];
      if (isAdmin) requests.push(API.get("/api/teams"), API.get("/api/users/getusers"));
      const responses = await Promise.all(requests);
      setProjects(responses[0].data.data || []);
      if (isAdmin) {
        setTeams(responses[1].data.data || []);
        setUsers(responses[2].data.data || []);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load Projects");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { load(); }, [load]);

  const reset = () => { setEditingId(null); setForm(emptyProject); };

  const edit = (project) => {
    setEditingId(project._id);
    setForm({
      name: project.name,
      description: project.description || "",
      deadline: project.deadline ? project.deadline.slice(0, 10) : "",
      status: project.status,
      team: project.team?._id || project.team || "",
      assignedUsers: (project.assignedUsers || []).map((user) => String(user._id || user.id || user)),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const payload = { ...form, deadline: form.deadline || null, team: form.team || null };
      if (editingId) await API.patch(`/api/projects/${editingId}`, payload);
      else await API.post("/api/projects", payload);
      setMessage(editingId ? "Project updated." : "Project created.");
      reset();
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save Project");
    }
  };

  const archive = async (id) => {
    if (!window.confirm("Archive this Project? Its Tasks will remain linked and will not be deleted.")) return;
    try {
      await API.delete(`/api/projects/${id}`);
      setMessage("Project archived safely.");
      if (selected?._id === id) setSelected(null);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to archive Project");
    }
  };

  const viewDetails = async (id) => {
    try {
      const response = await API.get(`/api/projects/${id}`);
      setSelected(response.data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load Project details");
    }
  };

  const toggleAssignedUser = (id) => setForm((current) => ({
    ...current,
    assignedUsers: current.assignedUsers.includes(id)
      ? current.assignedUsers.filter((userId) => userId !== id)
      : [...current.assignedUsers, id],
  }));

  return <section>
    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">{isAdmin ? "Admin workspace" : "User workspace"}</p>
    <h1 className="mt-2 text-3xl font-bold">Projects</h1>
    <p className="mt-2 text-slate-500">{isAdmin ? "Create and manage project delivery without orphaning Tasks." : "Projects assigned to your Team or directly to your account."}</p>

    {isAdmin && <form onSubmit={submit} className="mt-6 rounded-xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editingId ? "Edit Project" : "Create Project"}</h2>{editingId && <button type="button" onClick={reset} className="text-sm text-slate-500">Cancel</button>}</div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-semibold">Name<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength="2" required /></label>
        <label className="text-sm font-semibold">Deadline<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="date" value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} /></label>
        <label className="text-sm font-semibold">Status<select className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="planning">Planning</option><option value="active">Active</option><option value="completed">Completed</option><option value="on_hold">On hold</option></select></label>
        <label className="text-sm font-semibold">Team<select className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.team} onChange={(event) => setForm({ ...form, team: event.target.value })}><option value="">No Team</option>{teams.filter((team) => team.status === "active").map((team) => <option value={team._id} key={team._id}>{team.name}</option>)}</select></label>
        <label className="text-sm font-semibold md:col-span-2">Description<textarea className="mt-1 min-h-24 w-full rounded-lg border border-slate-300 p-3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
      </div>
      <p className="mt-4 text-sm font-semibold">Explicitly associated Users (optional)</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{users.map((user) => <label className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm" key={user.id}><input type="checkbox" checked={form.assignedUsers.includes(user.id)} onChange={() => toggleAssignedUser(user.id)} />{user.name}<span className="text-xs text-slate-500">{user.email}</span></label>)}</div>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">{editingId ? "Save Project" : "Create Project"}</button>
    </form>}

    {message && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
    {error && !isAdmin && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <p className="mt-8 text-slate-500">Loading Projects...</p> : <div className="mt-6 grid gap-4 md:grid-cols-2">{projects.length ? projects.map((project) => <article className="rounded-xl bg-white p-5 shadow-sm" key={project._id}><div className="flex justify-between gap-3"><h2 className="text-xl font-semibold">{project.name}</h2><span className="text-xs font-semibold uppercase text-indigo-600">{project.status}</span></div><p className="mt-2 text-slate-600">{project.description || "No description"}</p><p className="mt-3 text-sm text-slate-500">Deadline: {formatDate(project.deadline)}{project.team?.name ? ` | Team: ${project.team.name}` : ""}</p><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => viewDetails(project._id)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold">Details</button>{isAdmin && <><button type="button" onClick={() => edit(project)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold">Edit</button>{!project.isArchived && <button type="button" onClick={() => archive(project._id)} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600">Archive</button>}</>}</div></article>) : <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm">No projects yet. {isAdmin ? "Create your first one." : "Ask an Admin to assign one to you."}</div>}</div>}

    {selected && <div className="mt-6 rounded-xl bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">{selected.name} details</h2><button type="button" onClick={() => setSelected(null)} className="text-sm text-slate-500">Close</button></div><p className="mt-2 text-slate-600">{selected.description || "No description"}</p><div className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><p><span className="font-semibold">Status:</span> {selected.status}</p><p><span className="font-semibold">Deadline:</span> {formatDate(selected.deadline)}</p><p><span className="font-semibold">Team:</span> {selected.team?.name || "No Team"}</p><p><span className="font-semibold">Associated Users:</span> {selected.assignedUsers?.length || 0}</p></div><h3 className="mt-6 font-semibold">Team members</h3>{selected.team?.members?.length ? <ul className="mt-2 divide-y">{selected.team.members.map((member) => <li className="py-2" key={member._id || member}>{member.name || String(member)}</li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No Team members assigned.</p>}<h3 className="mt-6 font-semibold">Associated Tasks</h3>{selected.tasks?.length ? <ul className="mt-2 divide-y">{selected.tasks.map((task) => <li className="flex justify-between gap-3 py-2" key={task._id}><span>{task.title}</span><span className="text-sm capitalize text-slate-500">{task.status.replaceAll("_", " ")}</span></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No Tasks in this Project yet.</p>}</div>}
  </section>;
}
