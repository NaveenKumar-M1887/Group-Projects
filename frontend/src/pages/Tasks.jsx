import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../Components/api";
import { getSession } from "../Components/auth";

const emptyTask = { title: "", description: "", priority: "medium", dueDate: "", status: "todo", project: "", assignedTo: "" };
const formatDate = (value) => value ? new Date(value).toLocaleDateString() : "No due date";

export default function Tasks() {
  const isAdmin = getSession()?.role === "admin";
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [form, setForm] = useState(emptyTask);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const requests = [API.get("/api/tasks")];
      if (isAdmin) requests.push(API.get("/api/projects"), API.get("/api/teams"));
      const responses = await Promise.all(requests);
      setTasks(responses[0].data.data || []);
      if (isAdmin) {
        setProjects((responses[1].data.data || []).filter((project) => !project.isArchived));
        setTeams((responses[2].data.data || []).filter((team) => team.status === "active"));
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load Tasks");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { load(); }, [load]);

  const selectedProject = useMemo(() => projects.find((project) => project._id === form.project), [projects, form.project]);
  const selectedTeam = useMemo(() => teams.find((team) => team._id === (selectedProject?.team?._id || selectedProject?.team)), [teams, selectedProject]);
  const assignees = selectedTeam?.members || [];

  const reset = () => { setEditingId(null); setForm(emptyTask); };
  const edit = (task) => {
    setEditingId(task._id);
    setForm({ title: task.title, description: task.description || "", priority: task.priority, dueDate: task.dueDate?.slice(0, 10) || "", status: task.status, project: task.project?._id || task.project, assignedTo: task.assignedTo?._id || task.assignedTo });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const payload = { ...form, dueDate: form.dueDate ? new Date(`${form.dueDate}T23:59:59`).toISOString() : "" };
      if (editingId) await API.patch(`/api/tasks/${editingId}`, payload);
      else await API.post("/api/tasks", payload);
      setMessage(editingId ? "Task updated." : "Task created.");
      reset();
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save Task");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this Task permanently?")) return;
    try {
      await API.delete(`/api/tasks/${id}`);
      setMessage("Task deleted.");
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to delete Task");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await API.patch(`/api/tasks/${id}/status`, { status });
      setMessage("Task status updated.");
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update Task status");
    }
  };

  return <section>
    <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">{isAdmin ? "Admin workspace" : "User workspace"}</p>
    <h1 className="mt-2 text-3xl font-bold">Tasks</h1>
    <p className="mt-2 text-slate-500">{isAdmin ? "Create, assign, edit, and manage project Tasks." : "Update the status of Tasks assigned to you."}</p>

    {isAdmin && <form onSubmit={submit} className="mt-6 rounded-xl bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{editingId ? "Edit Task" : "Create Task"}</h2>{editingId && <button type="button" onClick={reset} className="text-sm text-slate-500">Cancel</button>}</div><div className="mt-4 grid gap-4 md:grid-cols-2"><label className="text-sm font-semibold">Title<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} minLength="2" required /></label><label className="text-sm font-semibold">Project<select className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.project} onChange={(event) => setForm({ ...form, project: event.target.value, assignedTo: "" })} required><option value="">Select Project</option>{projects.map((project) => <option value={project._id} key={project._id}>{project.name}</option>)}</select></label><label className="text-sm font-semibold">Priority<select className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label className="text-sm font-semibold">Status<select className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Done</option></select></label><label className="text-sm font-semibold">Due date<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} required /></label><label className="text-sm font-semibold">Assignee<select className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.assignedTo} onChange={(event) => setForm({ ...form, assignedTo: event.target.value })} required disabled={!form.project}><option value="">{form.project ? "Select Team member" : "Select a Project first"}</option>{assignees.map((member) => <option value={member._id} key={member._id}>{member.name} — {member.email}</option>)}</select><span className="mt-1 block text-xs font-normal text-slate-500">Only members of the selected Project Team are available.</span></label><label className="text-sm font-semibold md:col-span-2">Description<textarea className="mt-1 min-h-24 w-full rounded-lg border border-slate-300 p-3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label></div>{form.project && !selectedTeam && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">This Project has no active Team. Assign a Team before creating a Task.</p>}{error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={saving} className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : editingId ? "Save Task" : "Create Task"}</button></form>}

    {message && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
    {error && !isAdmin && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {loading ? <p className="mt-8 text-slate-500">Loading Tasks...</p> : tasks.length ? <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow-sm"><table className="min-w-full text-left text-sm"><thead className="border-b border-slate-200 bg-slate-50"><tr><th className="px-4 py-3 font-semibold">Task</th><th className="px-4 py-3 font-semibold">Project</th><th className="px-4 py-3 font-semibold">Assignee</th><th className="px-4 py-3 font-semibold">Priority</th><th className="px-4 py-3 font-semibold">Due</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{tasks.map((task) => <tr key={task._id}><td className="px-4 py-3"><p className="font-semibold">{task.title}</p><p className="max-w-xs text-xs text-slate-500">{task.description}</p></td><td className="px-4 py-3">{task.project?.name || "-"}</td><td className="px-4 py-3">{task.assignedTo?.name || "-"}</td><td className="px-4 py-3 capitalize">{task.priority}</td><td className="px-4 py-3">{formatDate(task.dueDate)}</td><td className="px-4 py-3"><span className="font-semibold capitalize text-indigo-700">{task.status.replaceAll("_", " ")}</span></td><td className="px-4 py-3"><div className="flex flex-wrap gap-2">{isAdmin ? <><button type="button" onClick={() => edit(task)} className="rounded border border-slate-300 px-2 py-1 font-semibold">Edit</button><button type="button" onClick={() => remove(task._id)} className="rounded border border-red-200 px-2 py-1 font-semibold text-red-600">Delete</button></> : <select aria-label={`Update status for ${task.title}`} className="rounded border border-slate-300 px-2 py-1" value={task.status} onChange={(event) => updateStatus(task._id, event.target.value)}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Done</option></select>}</div></td></tr>)}</tbody></table></div> : <div className="mt-6 rounded-xl bg-white p-6 text-slate-500 shadow-sm">No Tasks yet. {isAdmin ? "Create your first Task." : "Assigned Tasks will appear here."}</div>}
  </section>;
}
