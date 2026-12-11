import { ProfileSettings } from "../Settings";
import { getSession } from "../../Components/auth";

export default function AdminSettings() {
  const account = getSession()?.account;
  return <section className="mx-auto max-w-3xl"><p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Admin workspace</p><h1 className="mt-2 text-3xl font-bold">Settings</h1><p className="mt-2 text-slate-500">Signed in as {account?.email || "Admin"}. Role changes are managed from Users.</p><div className="mt-6"><ProfileSettings /></div></section>;
}
