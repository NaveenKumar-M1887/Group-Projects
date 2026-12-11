import { useEffect, useState } from "react";
import API from "../Components/api";
import { getSession, saveAccount } from "../Components/auth";

export function ProfileSettings() {
  const session = getSession();
  const [form, setForm] = useState({ name: session?.account?.name || "", age: session?.account?.age || "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [photoUrl, setPhotoUrl] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    API.get("/api/users/get-profile-photo").then((response) => setPhotoUrl(response.data.imageUrl)).catch(() => setPhotoUrl(""));
  }, []);

  const profileSubmit = async (event) => {
    event.preventDefault(); setError(""); setMessage(""); setSaving(true);
    try {
      const response = await API.patch("/api/users/me", { name: form.name, age: Number(form.age) });
      saveAccount(response.data.data); setMessage("Profile updated successfully.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Unable to update profile"); } finally { setSaving(false); }
  };

  const passwordSubmit = async (event) => {
    event.preventDefault(); setError(""); setMessage("");
    if (passwords.newPassword !== passwords.confirmPassword) { setError("New passwords do not match."); return; }
    try { await API.patch("/api/users/password", { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }); setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" }); setMessage("Password changed successfully."); } catch (requestError) { setError(requestError.response?.data?.message || "Unable to change password"); }
  };

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0]; if (!file) return; setError(""); setMessage("");
    try { const body = new FormData(); body.append("profilePhoto", file); await API.post("/api/users/upload-profile-photo", body); const response = await API.get("/api/users/get-profile-photo"); setPhotoUrl(response.data.imageUrl); setMessage("Profile photo uploaded successfully."); } catch (requestError) { setError(requestError.response?.data?.message || "Unable to upload profile photo"); }
  };

  return <div className="space-y-6"><div className="rounded-xl bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Profile</h2><p className="mt-1 text-sm text-slate-500">Update your name and age. Your role is controlled by the backend.</p><form onSubmit={profileSubmit} className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Name<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} minLength="3" required /></label><label className="text-sm font-semibold">Age<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="number" min="18" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} required /></label><button disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white disabled:opacity-60 sm:w-fit">{saving ? "Saving..." : "Save profile"}</button></form></div><div className="rounded-xl bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Change password</h2><form onSubmit={passwordSubmit} className="mt-4 grid gap-4 sm:grid-cols-3"><label className="text-sm font-semibold">Current password<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} required autoComplete="current-password" /></label><label className="text-sm font-semibold">New password<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="password" minLength="8" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} required autoComplete="new-password" /></label><label className="text-sm font-semibold">Confirm new password<input className="mt-1 w-full rounded-lg border border-slate-300 p-3" type="password" minLength="8" value={passwords.confirmPassword} onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })} required autoComplete="new-password" /></label><button className="rounded-lg border border-slate-300 px-4 py-2 font-semibold sm:w-fit">Change password</button></form></div><div className="rounded-xl bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Profile photo</h2><p className="mt-1 text-sm text-slate-500">Images are stored through the existing S3-backed profile photo feature.</p>{photoUrl && <img className="mt-4 h-24 w-24 rounded-full object-cover" src={photoUrl} alt="Your profile" />}{!photoUrl && <p className="mt-4 text-sm text-slate-500">No profile photo uploaded.</p>}<label className="mt-4 inline-block cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Choose image<input className="hidden" type="file" accept="image/*" onChange={uploadPhoto} /></label></div>{error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}</div>;
}

export default function Settings() {
  return <section className="mx-auto max-w-3xl"><p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Account</p><h1 className="mt-2 text-3xl font-bold">Settings</h1><p className="mt-2 text-slate-500">Manage your profile and password securely.</p><div className="mt-6"><ProfileSettings /></div></section>;
}
